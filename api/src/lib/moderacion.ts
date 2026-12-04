import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { bitacora, reportes, type Accion } from "@/db/schema";
import { AVISOS_PARA_OCULTAR } from "./reglas";

/**
 * Cuenta los teléfonos distintos que avisaron sobre el reporte desde la última revisión.
 * Si llegan a AVISOS_PARA_OCULTAR y el reporte sigue público, lo oculta hasta que alguien lo revise.
 * Devuelve true si lo ocultó en esta llamada.
 */
export async function ocultarSiHaceFalta(reporteId: string): Promise<boolean> {
  const filas = await db().execute<{ id: string }>(sql`
    UPDATE reportes SET visibilidad = 'oculto_auto'
    WHERE id = ${reporteId}
      AND visibilidad = 'publico'
      AND (
        SELECT count(DISTINCT a.huella_dispositivo)
        FROM avisos_contenido a
        WHERE a.reporte_id = ${reporteId}
          AND a.huella_dispositivo IS NOT NULL
          AND (reportes.revisado_en IS NULL OR a.creado_en > reportes.revisado_en)
      ) >= ${AVISOS_PARA_OCULTAR}
    RETURNING id
  `);
  const oculto = filas.rows.length > 0;
  if (oculto) {
    await registrar(null, reporteId, "oculto_auto", `${AVISOS_PARA_OCULTAR} avisos de teléfonos distintos`);
  }
  return oculto;
}

/** Guarda una línea en la bitácora. moderadorId null = lo hizo el sistema. */
export async function registrar(moderadorId: number | null, reporteId: string | null, accion: Accion, detalle?: string) {
  await db().insert(bitacora).values({ moderadorId, reporteId, accion, detalle: detalle?.slice(0, 300) ?? null });
}

/** true si el reporte existe y es visible al público. */
export async function existePublico(id: string) {
  const [fila] = await db()
    .select({ id: reportes.id })
    .from(reportes)
    .where(and(eq(reportes.id, id), eq(reportes.visibilidad, "publico")));
  return !!fila;
}
