import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { reportes, votos } from "@/db/schema";
import { huellaDe } from "@/lib/huella";
import { error, errorInterno } from "@/lib/respuestas";
import { esquemaUuid } from "@/lib/validacion";

/**
 * Registra el voto de este teléfono para subir la prioridad del reporte.
 * Un voto por teléfono por reporte; votar dos veces no suma.
 */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    if (!esquemaUuid.safeParse(id).success) return error(404, "No encontramos ese reporte.", "no_existe");

    const huella = huellaDe(req);
    if (!huella) return error(400, "Falta el identificador de la app.", "sin_dispositivo");

    const [existe] = await db().select({ id: reportes.id }).from(reportes).where(eq(reportes.id, id));
    if (!existe) return error(404, "No encontramos ese reporte.", "no_existe");

    await db()
      .insert(votos)
      .values({ reporteId: id, huellaDispositivo: huella.dispositivo })
      .onConflictDoNothing();

    const [conteo] = await db()
      .select({ votos: sql<number>`count(*)::int`.mapWith(Number) })
      .from(votos)
      .where(eq(votos.reporteId, id));

    return NextResponse.json({ votos: conteo?.votos ?? 0, yaVoto: true });
  } catch (e) {
    return errorInterno(e);
  }
}
