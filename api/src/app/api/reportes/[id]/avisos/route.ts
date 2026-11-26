import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { avisosContenido, reportes } from "@/db/schema";
import { error, errorInterno, errorValidacion } from "@/lib/respuestas";
import { esquemaAviso, esquemaUuid } from "@/lib/validacion";

/** Guarda un aviso de "contenido inapropiado". Se revisan a mano. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    if (!esquemaUuid.safeParse(id).success) return error(404, "No encontramos ese reporte.", "no_existe");

    const cuerpo = await req.json().catch(() => null);
    const datos = esquemaAviso.safeParse(cuerpo);
    if (!datos.success) return errorValidacion(datos.error);

    const [existe] = await db().select({ id: reportes.id }).from(reportes).where(eq(reportes.id, id));
    if (!existe) return error(404, "No encontramos ese reporte.", "no_existe");

    await db().insert(avisosContenido).values({ reporteId: id, motivo: datos.data.motivo });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    return errorInterno(e);
  }
}
