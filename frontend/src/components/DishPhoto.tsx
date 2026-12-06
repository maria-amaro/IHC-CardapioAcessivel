import { useState } from "react";
import { photoUrl } from "../data/api";

/**
 * Foto do prato. O texto alternativo é obrigatório no cadastro e é a descrição para quem não vê a imagem.
 * Se a foto não carregar, o espaço some e o resto do cartão continua completo.
 */
export function DishPhoto({ photoId, alt, large = false }: { photoId: string; alt: string; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (!photoId || failed) return null;
  return (
    <img
      key={photoId}
      className={`dish-photo${large ? " dish-photo--large" : ""}`}
      src={photoUrl(photoId)}
      alt={alt}
      loading={large ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
