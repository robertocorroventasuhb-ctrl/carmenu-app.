import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import type { ImagePickerAsset } from "expo-image-picker";
import { pedirUrlSubida } from "./api";
import { LADO_LARGO_FOTO, MAX_BYTES_FOTO, TIPOS_FOTO } from "./config";

export class ErrorFoto extends Error {}

export type FotoLista = { uri: string; bytes: number; blob: Blob };

/** Revisa el formato de la foto elegida. Devuelve un mensaje de error o null si está bien. */
export function revisarFormato(asset: ImagePickerAsset): string | null {
  const tipo = asset.mimeType?.toLowerCase();
  if (tipo && !TIPOS_FOTO.includes(tipo)) {
    return "Solo se aceptan fotos JPEG, PNG o WebP. Elige otra foto.";
  }
  return null;
}

/**
 * Reduce la foto (lado largo de 1600 px) y la vuelve a guardar como JPEG.
 * Al re‑codificarla se descartan los metadatos EXIF (modelo del teléfono, coordenadas, etc.).
 */
export async function prepararFoto(asset: ImagePickerAsset): Promise<FotoLista> {
  const error = revisarFormato(asset);
  if (error) throw new ErrorFoto(error);

  const contexto = ImageManipulator.manipulate(asset.uri);
  const ladoLargo = Math.max(asset.width, asset.height);
  if (ladoLargo > LADO_LARGO_FOTO) {
    contexto.resize(asset.width >= asset.height ? { width: LADO_LARGO_FOTO } : { height: LADO_LARGO_FOTO });
  }
  const imagen = await contexto.renderAsync();
  const resultado = await imagen.saveAsync({ format: SaveFormat.JPEG, compress: 0.7 });

  const blob = await (await fetch(resultado.uri)).blob();
  if (blob.size > MAX_BYTES_FOTO) {
    throw new ErrorFoto("La foto pesa más de 5 MB incluso después de comprimirla. Elige otra foto.");
  }
  return { uri: resultado.uri, bytes: blob.size, blob };
}

/** Sube la foto a R2 con la URL firmada que genera la API. Devuelve la clave del archivo. */
export async function subirFoto(foto: FotoLista): Promise<string> {
  const { url, clave } = await pedirUrlSubida("image/jpeg", foto.bytes);
  let res: Response;
  try {
    res = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "image/jpeg" },
      body: foto.blob,
    });
  } catch {
    throw new ErrorFoto("No se pudo subir la foto. Revisa tu internet e intenta de nuevo.");
  }
  if (!res.ok) throw new ErrorFoto("No se pudo subir la foto. Intenta de nuevo.");
  return clave;
}
