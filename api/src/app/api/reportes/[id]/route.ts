import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { categorias, reportes, votos } from "@/db/schema";
import { camposPublicos } from "@/lib/consultas";
import { huellaDe } from "@/lib/huella";
import { error, errorInterno } from "@/lib/respuestas";
import { esquemaUuid } from "@/lib/validacion";

export const dynamic = "force-dynamic";

// Solo lectura: en la Etapa 1 no existe ninguna ruta pública para editar ni borrar reportes.
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    if (!esquemaUuid.safeParse(id).success) return error(404, "No encontramos ese reporte.", "no_existe");

    const [fila] = await db()
      .select(camposPublicos)
      .from(reportes)
      .innerJoin(categorias, eq(reportes.categoriaId, categorias.id))
      .where(eq(reportes.id, id));
    if (!fila) return error(404, "No encontramos ese reporte.", "no_existe");

    // ¿Este teléfono ya votó por el reporte?
    const huella = huellaDe(req);
    let yaVoto = false;
    if (huella) {
      const [voto] = await db()
        .select({ id: votos.id })
        .from(votos)
        .where(and(eq(votos.reporteId, id), eq(votos.huellaDispositivo, huella.dispositivo)));
      yaVoto = !!voto;
    }

    return NextResponse.json({ reporte: { ...fila, yaVoto } });
  } catch (e) {
    return errorInterno(e);
  }
}
