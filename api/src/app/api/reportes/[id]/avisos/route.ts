import { NextResponse } from "next/server";
import { db } from "@/db";
import { avisosContenido } from "@/db/schema";
import { huellaDe, MENSAJE_LIMITE_AVISOS, superoLimiteAvisos } from "@/lib/huella";
import { existePublico, ocultarSiHaceFalta } from "@/lib/moderacion";
import { error, errorInterno, errorValidacion } from "@/lib/respuestas";
import { esquemaAviso, esquemaUuid } from "@/lib/validacion";

/**
 * Guarda un aviso de "contenido inapropiado". Un aviso por teléfono por reporte, con tope diario.
 * Si el reporte junta avisos de varios teléfonos distintos, se oculta solo hasta que alguien lo revise.
 */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    if (!esquemaUuid.safeParse(id).success) return error(404, "No encontramos ese reporte.", "no_existe");

    const huella = huellaDe(req);
    if (!huella) return error(400, "Falta el identificador de la app.", "sin_dispositivo");

    const cuerpo = await req.json().catch(() => null);
    const datos = esquemaAviso.safeParse(cuerpo);
    if (!datos.success) return errorValidacion(datos.error);

    if (!(await existePublico(id))) return error(404, "Este reporte no existe o ya está en revisión.", "no_existe");
    if (await superoLimiteAvisos(huella)) return error(429, MENSAJE_LIMITE_AVISOS, "limite_avisos");

    const nuevo = await db()
      .insert(avisosContenido)
      .values({ reporteId: id, motivo: datos.data.motivo, huellaDispositivo: huella.dispositivo, huellaIp: huella.ip })
      .onConflictDoNothing()
      .returning({ id: avisosContenido.id });

    // Si este teléfono ya había avisado, respondemos igual para no dar pistas, pero no cuenta doble.
    if (nuevo.length > 0) await ocultarSiHaceFalta(id);
    return NextResponse.json({ ok: true, yaAvisaste: nuevo.length === 0 }, { status: 201 });
  } catch (e) {
    return errorInterno(e);
  }
}
