import { DeleteObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

function variable(nombre: string) {
  const v = process.env[nombre];
  if (!v) throw new Error(`Falta la variable de entorno ${nombre}`);
  return v;
}

let cliente: S3Client | null = null;
function r2() {
  if (!cliente) {
    cliente = new S3Client({
      region: "auto",
      endpoint: `https://${variable("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: variable("R2_ACCESS_KEY_ID"),
        secretAccessKey: variable("R2_SECRET_ACCESS_KEY"),
      },
    });
  }
  return cliente;
}

/** URL firmada para un PUT con tipo y tamaño exactos; R2 rechaza cualquier otra cosa. */
export async function urlDeSubida(clave: string, tipo: string, bytes: number) {
  const comando = new PutObjectCommand({
    Bucket: variable("R2_BUCKET"),
    Key: clave,
    ContentType: tipo,
    ContentLength: bytes,
  });
  return getSignedUrl(r2(), comando, {
    expiresIn: 600,
    signableHeaders: new Set(["content-type", "content-length"]),
  });
}

/** Datos del objeto ya subido, o null si no existe. */
export async function datosDeObjeto(clave: string) {
  try {
    const r = await r2().send(new HeadObjectCommand({ Bucket: variable("R2_BUCKET"), Key: clave }));
    return { bytes: r.ContentLength ?? 0, tipo: r.ContentType ?? "" };
  } catch {
    return null;
  }
}

export function urlPublica(clave: string) {
  return `${variable("R2_PUBLIC_URL").replace(/\/$/, "")}/${clave}`;
}

export const FORMATO_CLAVE = /^reportes\/[0-9a-f-]{36}\.(jpg|png|webp)$/;

/** Borra la foto de un reporte a partir de su URL pública. No falla si ya no existe. */
export async function borrarFoto(fotoUrl: string) {
  const base = `${variable("R2_PUBLIC_URL").replace(/\/$/, "")}/`;
  if (!fotoUrl.startsWith(base)) return;
  const clave = fotoUrl.slice(base.length);
  if (!FORMATO_CLAVE.test(clave)) return;
  await r2().send(new DeleteObjectCommand({ Bucket: variable("R2_BUCKET"), Key: clave }));
}
