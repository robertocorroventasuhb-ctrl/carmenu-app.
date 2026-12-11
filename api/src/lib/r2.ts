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
      // R2_ENDPOINT solo sirve para pruebas locales con un servidor compatible con S3.
      endpoint: process.env.R2_ENDPOINT || `https://${variable("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
      forcePathStyle: Boolean(process.env.R2_ENDPOINT),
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

export const VARIABLES_R2 = ["R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET", "R2_PUBLIC_URL"] as const;

export type PasoRevision = { nombre: string; ok: boolean; detalle: string };

/**
 * Prueba de punta a punta para el panel: sube un archivo de prueba, lo abre desde la URL
 * pública y lo borra. Nunca muestra los valores de las llaves.
 */
export async function revisarConexion(): Promise<PasoRevision[]> {
  const faltan = VARIABLES_R2.filter((n) => !process.env[n]);
  const pasos: PasoRevision[] = [
    {
      nombre: "Datos de Cloudflare en Vercel",
      ok: faltan.length === 0,
      detalle: faltan.length === 0 ? "Están los 5 datos." : `Falta: ${faltan.join(", ")}.`,
    },
  ];
  if (faltan.length > 0) return pasos;

  const clave = `prueba/conexion-${Date.now()}.txt`;
  const contenido = "Vista Carmelita: prueba de conexión";
  try {
    await r2().send(
      new PutObjectCommand({ Bucket: variable("R2_BUCKET"), Key: clave, Body: contenido, ContentType: "text/plain" }),
    );
    pasos.push({ nombre: "Guardar una foto de prueba", ok: true, detalle: "Cloudflare aceptó el archivo." });
  } catch (e) {
    pasos.push({ nombre: "Guardar una foto de prueba", ok: false, detalle: explicarError(e) });
    return pasos;
  }

  try {
    const r = await fetch(urlPublica(clave), { cache: "no-store" });
    const texto = r.ok ? await r.text() : "";
    pasos.push({
      nombre: "Verla desde internet",
      ok: texto === contenido,
      detalle:
        texto === contenido
          ? "La foto se ve con la dirección pública."
          : `No se pudo abrir (código ${r.status}). Revisa que el acceso público (r2.dev) esté activado y que R2_PUBLIC_URL sea esa dirección.`,
    });
  } catch {
    pasos.push({
      nombre: "Verla desde internet",
      ok: false,
      detalle: "No se pudo abrir la dirección pública. Revisa R2_PUBLIC_URL (debe empezar con https://).",
    });
  }

  try {
    await r2().send(new DeleteObjectCommand({ Bucket: variable("R2_BUCKET"), Key: clave }));
    pasos.push({ nombre: "Borrar la foto de prueba", ok: true, detalle: "Se borró sin problema." });
  } catch (e) {
    pasos.push({ nombre: "Borrar la foto de prueba", ok: false, detalle: explicarError(e) });
  }
  return pasos;
}

function explicarError(e: unknown) {
  const nombre = (e as { name?: string })?.name ?? "";
  if (nombre === "NoSuchBucket") return "No existe un bucket con ese nombre. Revisa R2_BUCKET.";
  if (nombre === "InvalidAccessKeyId" || nombre === "SignatureDoesNotMatch")
    return "Las llaves no coinciden. Revisa R2_ACCESS_KEY_ID y R2_SECRET_ACCESS_KEY.";
  if (nombre === "AccessDenied" || nombre === "Unauthorized")
    return "La llave no tiene permiso de escritura en este bucket (debe ser «Object Read & Write»).";
  return `Cloudflare respondió: ${nombre || "error desconocido"}. Revisa R2_ACCOUNT_ID.`;
}
