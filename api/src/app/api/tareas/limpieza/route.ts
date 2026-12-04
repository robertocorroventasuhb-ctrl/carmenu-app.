import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { DIAS_CONSERVAR_HUELLAS } from "@/lib/reglas";
import { error, errorInterno } from "@/lib/respuestas";

export const dynamic = "force-dynamic";

function autorizado(req: Request) {
  const secreto = process.env.CRON_SECRET;
  const recibido = req.headers.get("authorization") ?? "";
  if (!secreto) return false;
  const esperado = Buffer.from(`Bearer ${secreto}`);
  const dado = Buffer.from(recibido);
  return esperado.length === dado.length && timingSafeEqual(esperado, dado);
}

/**
 * Tarea diaria (Vercel Cron): borra los hashes de teléfono y red de reportes y avisos con más de
 * DIAS_CONSERVAR_HUELLAS días, y los intentos de acceso y sesiones vencidas del panel.
 * Así se cumple el plazo de conservación que dice el aviso de privacidad.
 */
export async function GET(req: Request) {
  if (!autorizado(req)) return error(401, "No autorizado.", "no_autorizado");
  try {
    const dias = DIAS_CONSERVAR_HUELLAS;
    const reportes = await db().execute(sql`
      UPDATE reportes SET huella_dispositivo = ''
      WHERE huella_dispositivo <> '' AND creado_en < now() - make_interval(days => ${dias})
    `);
    const avisos = await db().execute(sql`
      UPDATE avisos_contenido SET huella_dispositivo = NULL, huella_ip = NULL
      WHERE huella_dispositivo IS NOT NULL AND creado_en < now() - make_interval(days => ${dias})
    `);
    await db().execute(sql`DELETE FROM intentos_acceso WHERE creado_en < now() - interval '1 day'`);
    await db().execute(sql`DELETE FROM sesiones WHERE expira_en < now()`);
    return NextResponse.json({
      ok: true,
      reportes: reportes.rowCount ?? 0,
      avisos: avisos.rowCount ?? 0,
    });
  } catch (e) {
    return errorInterno(e);
  }
}
