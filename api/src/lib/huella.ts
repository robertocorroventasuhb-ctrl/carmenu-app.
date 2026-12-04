import { createHash } from "node:crypto";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import {
  LIMITE_DIARIO_AVISOS_DISPOSITIVO,
  LIMITE_DIARIO_AVISOS_IP,
  LIMITE_DIARIO_DISPOSITIVO,
  LIMITE_DIARIO_IP,
} from "./reglas";

const ENCABEZADO_DISPOSITIVO = "x-dispositivo";
const FORMATO_DISPOSITIVO = /^[A-Za-z0-9-]{16,64}$/;

function hash(valor: string) {
  const sal = process.env.HUELLA_SAL;
  if (!sal) throw new Error("Falta la variable de entorno HUELLA_SAL");
  return createHash("sha256").update(`${sal}:${valor}`).digest("hex");
}

/** Hash de la IP de la petición (para límites del panel). */
export function hashIp(req: Request) {
  return hash(`ip:${ipDe(req)}`);
}

function ipDe(req: Request) {
  const reenviada = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return reenviada || req.headers.get("x-real-ip") || "desconocida";
}

export type Huella = { dispositivo: string; ip: string; texto: string };

/** Devuelve la huella con solo hashes, o null si falta el identificador del dispositivo. */
export function huellaDe(req: Request): Huella | null {
  const id = req.headers.get(ENCABEZADO_DISPOSITIVO);
  if (!id || !FORMATO_DISPOSITIVO.test(id)) return null;
  const dispositivo = hash(`dispositivo:${id}`);
  const ip = hash(`ip:${ipDe(req)}`);
  return { dispositivo, ip, texto: `${dispositivo}.${ip}` };
}

/** true si la huella ya llegó al límite de reportes de las últimas 24 horas. */
export async function superoLimiteDiario(h: Huella): Promise<boolean> {
  const filas = await db().execute<{ por_dispositivo: number; por_ip: number }>(sql`
    SELECT
      count(*) FILTER (WHERE huella_dispositivo LIKE ${h.dispositivo + ".%"})::int AS por_dispositivo,
      count(*) FILTER (WHERE huella_dispositivo LIKE ${"%." + h.ip})::int AS por_ip
    FROM reportes
    WHERE creado_en > now() - interval '24 hours'
  `);
  const fila = filas.rows[0];
  if (!fila) return false;
  return (
    Number(fila.por_dispositivo) >= LIMITE_DIARIO_DISPOSITIVO ||
    Number(fila.por_ip) >= LIMITE_DIARIO_IP
  );
}

/** true si la huella ya llegó al límite de avisos de las últimas 24 horas. */
export async function superoLimiteAvisos(h: Huella): Promise<boolean> {
  const filas = await db().execute<{ por_dispositivo: number; por_ip: number }>(sql`
    SELECT
      count(*) FILTER (WHERE huella_dispositivo = ${h.dispositivo})::int AS por_dispositivo,
      count(*) FILTER (WHERE huella_ip = ${h.ip})::int AS por_ip
    FROM avisos_contenido
    WHERE creado_en > now() - interval '24 hours'
  `);
  const fila = filas.rows[0];
  if (!fila) return false;
  return (
    Number(fila.por_dispositivo) >= LIMITE_DIARIO_AVISOS_DISPOSITIVO ||
    Number(fila.por_ip) >= LIMITE_DIARIO_AVISOS_IP
  );
}

export const MENSAJE_LIMITE_AVISOS =
  "Ya enviaste muchos avisos hoy. Podrás enviar más mañana. ¡Gracias por cuidar la app!";

export const MENSAJE_LIMITE =
  "Llegaste al límite de 5 reportes por día desde este teléfono. Podrás enviar más reportes mañana. ¡Gracias por ayudar a tu ciudad!";
