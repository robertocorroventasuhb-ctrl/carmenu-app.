import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categorias, reportes } from "@/db/schema";
import { camposPublicos, esPublico } from "@/lib/consultas";
import { errorInterno } from "@/lib/respuestas";

export const dynamic = "force-dynamic";

const MAX_PUNTOS = 500;

/** Los reportes más recientes para dibujarlos como puntos en el mapa. */
export async function GET() {
  try {
    const filas = await db()
      .select(camposPublicos)
      .from(reportes)
      .innerJoin(categorias, eq(reportes.categoriaId, categorias.id))
      .where(esPublico)
      .orderBy(desc(reportes.creadoEn))
      .limit(MAX_PUNTOS);
    return NextResponse.json({ reportes: filas });
  } catch (e) {
    return errorInterno(e);
  }
}
