import { createHash, timingSafeEqual } from "node:crypto";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { moderadores } from "@/db/schema";

export async function hayModeradores() {
  const [fila] = await db().select({ n: sql<number>`count(*)::int` }).from(moderadores);
  return (fila?.n ?? 0) > 0;
}

/** Compara el código escrito con PANEL_CODIGO_INICIAL sin filtrar información por el tiempo. */
export function codigoInicialCorrecto(escrito: string) {
  const esperado = process.env.PANEL_CODIGO_INICIAL?.trim();
  if (!esperado) return false;
  const a = createHash("sha256").update(escrito.trim()).digest();
  const b = createHash("sha256").update(esperado).digest();
  return timingSafeEqual(a, b);
}
