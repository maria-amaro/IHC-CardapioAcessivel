import { DatabaseSync } from "node:sqlite";
import {
  DEFAULT_CROSS_CONTACT_DETAIL,
  DEFAULT_CROSS_CONTACT_NOTICE,
  isValidSlug,
  type Dish,
  type RestaurantInfo,
} from "../../frontend/src/data/menu";
import { LIMITS, sanitizeDish, sanitizeRestaurant } from "../../frontend/src/data/validate";

/** Limites de armazenamento de fotos por restaurante. */
export const PHOTO_LIMITS = { count: 300, totalBytes: 60 * 1024 * 1024 };

export interface RestaurantRow {
  slug: string;
  name: string;
  tagline: string;
  table_label: string;
  cross_notice: string;
  cross_detail: string;
  /** Conta dona do cardápio. Nulo = cardápio de exemplo, somente leitura. */
  owner_id: number | null;
}

export interface AccountRow {
  id: number;
  email: string;
  password_hash: string;
  recovery_hash: string;
}

export interface SessionRow {
  account_id: number;
  created_at: string;
  expires_at: string;
}

export const MAX_RESTAURANTS_PER_ACCOUNT = 10;

interface PhotoRow {
  mime: string;
  bytes: Uint8Array;
}

/**
 * Acesso ao banco (SQLite). Toda consulta usa parâmetros (nunca concatena texto vindo de fora)
 * e todo acesso a prato ou foto é filtrado pelo restaurante (slug) já autenticado.
 */
export class Repo {
  private readonly db: DatabaseSync;

  constructor(file: string) {
    this.db = new DatabaseSync(file);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;
      PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS accounts (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        email         TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        recovery_hash TEXT NOT NULL,
        created_at    TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        created_at TEXT NOT NULL,
        expires_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS sessions_account ON sessions(account_id);
      CREATE TABLE IF NOT EXISTS restaurants (
        slug         TEXT PRIMARY KEY,
        owner_id     INTEGER REFERENCES accounts(id) ON DELETE CASCADE,
        name         TEXT NOT NULL,
        tagline      TEXT NOT NULL DEFAULT '',
        table_label  TEXT NOT NULL DEFAULT '',
        cross_notice TEXT NOT NULL,
        cross_detail TEXT NOT NULL,
        created_at   TEXT NOT NULL,
        updated_at   TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS dishes (
        slug     TEXT NOT NULL REFERENCES restaurants(slug) ON DELETE CASCADE,
        id       TEXT NOT NULL,
        position INTEGER NOT NULL,
        status   TEXT NOT NULL,
        photo_id TEXT NOT NULL DEFAULT '',
        data     TEXT NOT NULL,
        PRIMARY KEY (slug, id)
      );
      CREATE TABLE IF NOT EXISTS photos (
        id         TEXT PRIMARY KEY,
        slug       TEXT NOT NULL REFERENCES restaurants(slug) ON DELETE CASCADE,
        mime       TEXT NOT NULL,
        size       INTEGER NOT NULL,
        bytes      BLOB NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS photos_slug ON photos(slug);
    `);
    this.migrate();
  }

  /** Bancos criados antes das contas usavam uma chave de edição por cardápio. Eles passam a ser cardápios sem dono (somente leitura). */
  private migrate() {
    const cols = (this.db.prepare("PRAGMA table_info(restaurants)").all() as { name: string }[]).map((c) => c.name);
    if (!cols.includes("owner_id")) {
      this.db.exec("ALTER TABLE restaurants ADD COLUMN owner_id INTEGER REFERENCES accounts(id) ON DELETE CASCADE");
    }
    if (cols.includes("key_hash")) this.db.exec("ALTER TABLE restaurants DROP COLUMN key_hash");
    this.db.exec("CREATE INDEX IF NOT EXISTS restaurants_owner ON restaurants(owner_id)");
  }

  close() {
    this.db.close();
  }

  private tx<T>(fn: () => T): T {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const out = fn();
      this.db.exec("COMMIT");
      return out;
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
  }

  /* ------------------------------ restaurantes ------------------------------ */

  getRestaurantRow(slug: string): RestaurantRow | undefined {
    if (!isValidSlug(slug)) return undefined;
    return this.db
      .prepare("SELECT slug, owner_id, name, tagline, table_label, cross_notice, cross_detail FROM restaurants WHERE slug = ?")
      .get(slug) as RestaurantRow | undefined;
  }

  toInfo(row: RestaurantRow): RestaurantInfo {
    return (
      sanitizeRestaurant({
        name: row.name,
        tagline: row.tagline,
        table: row.table_label,
        crossContactNotice: row.cross_notice,
        crossContactDetail: row.cross_detail,
      }) ?? { name: row.slug, tagline: "", table: "", crossContactNotice: DEFAULT_CROSS_CONTACT_NOTICE, crossContactDetail: DEFAULT_CROSS_CONTACT_DETAIL }
    );
  }

  /** Cria o restaurante. Retorna false se o endereço já existe. `ownerId` nulo cria um cardápio de exemplo, sem dono. */
  createRestaurant(slug: string, info: RestaurantInfo, ownerId: number | null): boolean {
    const now = new Date().toISOString();
    const res = this.db
      .prepare(
        `INSERT INTO restaurants (slug, owner_id, name, tagline, table_label, cross_notice, cross_detail, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO NOTHING`,
      )
      .run(slug, ownerId, info.name, info.tagline, info.table, info.crossContactNotice, info.crossContactDetail, now, now);
    return Number(res.changes) === 1;
  }

  listRestaurantsOf(ownerId: number): { slug: string; name: string }[] {
    return this.db.prepare("SELECT slug, name FROM restaurants WHERE owner_id = ? ORDER BY created_at, slug").all(ownerId) as { slug: string; name: string }[];
  }

  countRestaurantsOf(ownerId: number): number {
    return Number((this.db.prepare("SELECT COUNT(*) AS n FROM restaurants WHERE owner_id = ?").get(ownerId) as { n: number }).n);
  }

  /* --------------------------------- contas --------------------------------- */

  /** Cria a conta. Retorna o id, ou null se o e-mail já tem conta. */
  createAccount(email: string, passwordHash: string, recoveryHash: string): number | null {
    const res = this.db
      .prepare("INSERT INTO accounts (email, password_hash, recovery_hash, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO NOTHING")
      .run(email, passwordHash, recoveryHash, new Date().toISOString());
    return Number(res.changes) === 1 ? Number(res.lastInsertRowid) : null;
  }

  getAccountByEmail(email: string): AccountRow | undefined {
    return this.db.prepare("SELECT id, email, password_hash, recovery_hash FROM accounts WHERE email = ?").get(email) as AccountRow | undefined;
  }

  getAccount(id: number): AccountRow | undefined {
    return this.db.prepare("SELECT id, email, password_hash, recovery_hash FROM accounts WHERE id = ?").get(id) as AccountRow | undefined;
  }

  /** Troca a senha e o código de recuperação e encerra todas as sessões da conta. */
  resetPassword(id: number, passwordHash: string, recoveryHash: string) {
    this.tx(() => {
      this.db.prepare("UPDATE accounts SET password_hash = ?, recovery_hash = ? WHERE id = ?").run(passwordHash, recoveryHash, id);
      this.db.prepare("DELETE FROM sessions WHERE account_id = ?").run(id);
    });
  }

  /** Apaga a conta, e junto os cardápios, pratos, fotos e sessões dela. */
  deleteAccount(id: number) {
    this.db.prepare("DELETE FROM accounts WHERE id = ?").run(id);
  }

  /* -------------------------------- sessões -------------------------------- */

  createSession(tokenHash: string, accountId: number, expiresAt: string) {
    this.db
      .prepare("INSERT INTO sessions (token_hash, account_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
      .run(tokenHash, accountId, new Date().toISOString(), expiresAt);
  }

  getSession(tokenHash: string): SessionRow | undefined {
    return this.db.prepare("SELECT account_id, created_at, expires_at FROM sessions WHERE token_hash = ?").get(tokenHash) as SessionRow | undefined;
  }

  extendSession(tokenHash: string, expiresAt: string) {
    this.db.prepare("UPDATE sessions SET expires_at = ? WHERE token_hash = ?").run(expiresAt, tokenHash);
  }

  deleteSession(tokenHash: string) {
    this.db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
  }

  sweepSessions(): number {
    return Number(this.db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(new Date().toISOString()).changes);
  }

  suggestSlug(base: string): string | null {
    for (let n = 2; n <= 20; n++) {
      const candidate = `${base.slice(0, 36)}-${n}`;
      if (isValidSlug(candidate) && !this.getRestaurantRow(candidate)) return candidate;
    }
    return null;
  }

  updateRestaurant(slug: string, info: RestaurantInfo) {
    this.db
      .prepare("UPDATE restaurants SET name = ?, tagline = ?, table_label = ?, cross_notice = ?, cross_detail = ?, updated_at = ? WHERE slug = ?")
      .run(info.name, info.tagline, info.table, info.crossContactNotice, info.crossContactDetail, new Date().toISOString(), slug);
  }

  deleteRestaurant(slug: string) {
    this.db.prepare("DELETE FROM restaurants WHERE slug = ?").run(slug);
  }

  /* --------------------------------- pratos --------------------------------- */

  listDishes(slug: string, publishedOnly: boolean): Dish[] {
    const sql = publishedOnly
      ? "SELECT data FROM dishes WHERE slug = ? AND status = 'publicado' ORDER BY position, id"
      : "SELECT data FROM dishes WHERE slug = ? ORDER BY position, id";
    const rows = this.db.prepare(sql).all(slug) as { data: string }[];
    const out: Dish[] = [];
    for (const r of rows) {
      try {
        // Revalida ao ler: se alguém mexeu no banco, nada inseguro passa adiante.
        const d = sanitizeDish(JSON.parse(r.data));
        if (d && (!publishedOnly || d.status === "publicado")) out.push(d);
      } catch {
        /* linha corrompida: ignora */
      }
    }
    return out;
  }

  dishExists(slug: string, id: string): boolean {
    return !!this.db.prepare("SELECT 1 FROM dishes WHERE slug = ? AND id = ?").get(slug, id);
  }

  private dishCount(slug: string): number {
    return Number((this.db.prepare("SELECT COUNT(*) AS n FROM dishes WHERE slug = ?").get(slug) as { n: number }).n);
  }

  private dropPhotoIfOrphan(slug: string, photoId: string) {
    if (!photoId) return;
    this.db
      .prepare("DELETE FROM photos WHERE id = ? AND slug = ? AND NOT EXISTS (SELECT 1 FROM dishes WHERE dishes.photo_id = photos.id)")
      .run(photoId, slug);
  }

  /** Cria ou atualiza um prato. Retorna false se o limite de pratos foi atingido. */
  upsertDish(slug: string, dish: Dish): boolean {
    return this.tx(() => {
      const prev = this.db.prepare("SELECT position, photo_id FROM dishes WHERE slug = ? AND id = ?").get(slug, dish.id) as
        | { position: number; photo_id: string }
        | undefined;
      let position: number;
      if (prev) position = Number(prev.position);
      else {
        if (this.dishCount(slug) >= LIMITS.dishes) return false;
        const max = this.db.prepare("SELECT COALESCE(MAX(position), -1) AS m FROM dishes WHERE slug = ?").get(slug) as { m: number };
        position = Number(max.m) + 1;
      }
      this.db
        .prepare(
          `INSERT INTO dishes (slug, id, position, status, photo_id, data) VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(slug, id) DO UPDATE SET status = excluded.status, photo_id = excluded.photo_id, data = excluded.data`,
        )
        .run(slug, dish.id, position, dish.status, dish.photoId, JSON.stringify(dish));
      if (prev && prev.photo_id !== dish.photoId) this.dropPhotoIfOrphan(slug, prev.photo_id);
      return true;
    });
  }

  deleteDish(slug: string, id: string): boolean {
    return this.tx(() => {
      const prev = this.db.prepare("SELECT photo_id FROM dishes WHERE slug = ? AND id = ?").get(slug, id) as { photo_id: string } | undefined;
      if (!prev) return false;
      this.db.prepare("DELETE FROM dishes WHERE slug = ? AND id = ?").run(slug, id);
      this.dropPhotoIfOrphan(slug, prev.photo_id);
      return true;
    });
  }

  /** Insere vários pratos novos de uma vez. Ignora ids que já existem e respeita o limite. */
  insertDishes(slug: string, dishes: Dish[]): { saved: Dish[]; skipped: number } {
    return this.tx(() => {
      const saved: Dish[] = [];
      let skipped = 0;
      for (const d of dishes) {
        if (this.dishExists(slug, d.id) || this.dishCount(slug) >= LIMITS.dishes) {
          skipped++;
          continue;
        }
        const max = this.db.prepare("SELECT COALESCE(MAX(position), -1) AS m FROM dishes WHERE slug = ?").get(slug) as { m: number };
        this.db
          .prepare("INSERT INTO dishes (slug, id, position, status, photo_id, data) VALUES (?, ?, ?, ?, ?, ?)")
          .run(slug, d.id, Number(max.m) + 1, d.status, d.photoId, JSON.stringify(d));
        saved.push(d);
      }
      return { saved, skipped };
    });
  }

  /* --------------------------------- fotos ---------------------------------- */

  photoBelongs(slug: string, photoId: string): boolean {
    return !!this.db.prepare("SELECT 1 FROM photos WHERE id = ? AND slug = ?").get(photoId, slug);
  }

  /** Salva a foto. Retorna false se a cota do restaurante foi atingida. */
  insertPhoto(slug: string, id: string, mime: string, bytes: Uint8Array): boolean {
    return this.tx(() => {
      const usage = this.db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(size), 0) AS s FROM photos WHERE slug = ?").get(slug) as { n: number; s: number };
      if (Number(usage.n) >= PHOTO_LIMITS.count || Number(usage.s) + bytes.length > PHOTO_LIMITS.totalBytes) return false;
      this.db.prepare("INSERT INTO photos (id, slug, mime, size, bytes, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(id, slug, mime, bytes.length, bytes, new Date().toISOString());
      return true;
    });
  }

  getPhoto(id: string): PhotoRow | undefined {
    return this.db.prepare("SELECT mime, bytes FROM photos WHERE id = ?").get(id) as PhotoRow | undefined;
  }

  /** Apaga fotos enviadas que nunca foram usadas em um prato (mais antigas que o limite). */
  sweepOrphanPhotos(olderThanMs: number): number {
    const cutoff = new Date(Date.now() - olderThanMs).toISOString();
    const res = this.db
      .prepare("DELETE FROM photos WHERE created_at < ? AND NOT EXISTS (SELECT 1 FROM dishes WHERE dishes.photo_id = photos.id)")
      .run(cutoff);
    return Number(res.changes);
  }
}
