/*
 * Prepara a foto antes do envio: reduz o tamanho e regrava a imagem em um canvas.
 * Regravar descarta metadados (como localização GPS da câmera) e limita o peso do arquivo.
 */

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_INPUT_BYTES = 15 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 900 * 1024;

export const PHOTO_ACCEPT = ACCEPTED.join(",");

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function preparePhoto(file: File): Promise<Blob> {
  if (!ACCEPTED.includes(file.type)) throw new Error("Use uma foto JPEG, PNG ou WebP.");
  if (file.size > MAX_INPUT_BYTES) throw new Error("A foto é grande demais (máximo de 15 MB).");

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Não foi possível abrir essa foto. Tente outro arquivo.");
  }

  try {
    for (const maxSide of [1200, 900, 640]) {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Seu navegador não conseguiu preparar a foto.");
      ctx.fillStyle = "#fff"; // fundo branco para PNG com transparência
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const quality of [0.85, 0.7, 0.55]) {
        // WebP quando o navegador sabe gerar; senão JPEG.
        let blob = await toBlob(canvas, "image/webp", quality);
        if (!blob || blob.type !== "image/webp") blob = await toBlob(canvas, "image/jpeg", quality);
        if (blob && blob.size <= MAX_OUTPUT_BYTES) return blob;
      }
    }
  } finally {
    bitmap.close();
  }
  throw new Error("Não foi possível reduzir a foto o suficiente. Tente uma foto menor.");
}
