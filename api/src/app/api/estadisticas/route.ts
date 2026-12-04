import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { errorInterno } from "@/lib/respuestas";

export const dynamic = "force-dynamic";

/** Conteos para el inicio de la app: total de reportes públicos, en proceso y resueltos. */
export async function GET() {
  try {
    const filas = await db().execute<{ total: number; en_proceso: number; resueltos: number }>(sql`
      SELECT
        count(*)::int AS total,
        count(*) FILTER (WHERE estado = 'en_proceso')::int AS en_proceso,
        count(*) FILTER (WHERE estado = 'resuelto')::int AS resueltos
      FROM reportes
      WHERE visibilidad = 'publico'
    `);
    const f = filas.rows[0];
    return NextResponse.json(
      { total: Number(f?.total ?? 0), enProceso: Number(f?.en_proceso ?? 0), resueltos: Number(f?.resueltos ?? 0) },
      { headers: { "Cache-Control": "public, max-age=60" } },
    );
  } catch (e) {
    return errorInterno(e);
  }
}
