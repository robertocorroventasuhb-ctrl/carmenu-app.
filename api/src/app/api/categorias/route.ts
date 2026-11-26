import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categorias } from "@/db/schema";
import { errorInterno } from "@/lib/respuestas";

export const dynamic = "force-dynamic";

/** Categorías activas, para el formulario y los filtros. */
export async function GET() {
  try {
    const filas = await db()
      .select({ id: categorias.id, nombre: categorias.nombre, color: categorias.color })
      .from(categorias)
      .where(eq(categorias.activa, true))
      .orderBy(asc(categorias.id));
    return NextResponse.json({ categorias: filas });
  } catch (e) {
    return errorInterno(e);
  }
}
