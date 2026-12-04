import { NextResponse } from "next/server";
import { and, desc, eq, lt, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { categorias, reportes } from "@/db/schema";
import { camposPublicos, esPublico } from "@/lib/consultas";
import { huellaDe, MENSAJE_LIMITE, superoLimiteDiario } from "@/lib/huella";
import { datosDeObjeto, urlPublica } from "@/lib/r2";
import { MAX_BYTES_FOTO, TIPOS_FOTO } from "@/lib/reglas";
import { error, errorInterno, errorValidacion } from "@/lib/respuestas";
import { esquemaLista, esquemaReporte } from "@/lib/validacion";

export const dynamic = "force-dynamic";

/** Lista paginada, más recientes primero, con filtros opcionales por categoría y estado. */
export async function GET(req: Request) {
  try {
    const params = Object.fromEntries(new URL(req.url).searchParams);
    const datos = esquemaLista.safeParse(params);
    if (!datos.success) return errorValidacion(datos.error);
    const { categoria, estado, limite, cursor } = datos.data;

    const condiciones: (SQL | undefined)[] = [esPublico];
    if (categoria) condiciones.push(eq(reportes.categoriaId, categoria));
    if (estado) condiciones.push(eq(reportes.estado, estado));
    if (cursor) {
      const corte = cursor.lastIndexOf("_");
      const fecha = new Date(cursor.slice(0, corte));
      const id = cursor.slice(corte + 1);
      if (Number.isNaN(fecha.getTime())) return error(400, "Cursor no válido.", "validacion");
      condiciones.push(
        or(lt(reportes.creadoEn, fecha), and(eq(reportes.creadoEn, fecha), lt(reportes.id, id))),
      );
    }

    const filas = await db()
      .select(camposPublicos)
      .from(reportes)
      .innerJoin(categorias, eq(reportes.categoriaId, categorias.id))
      .where(and(...condiciones))
      .orderBy(desc(reportes.creadoEn), desc(reportes.id))
      .limit(limite + 1);

    const hayMas = filas.length > limite;
    const pagina = hayMas ? filas.slice(0, limite) : filas;
    const ultimo = pagina.at(-1);
    const siguiente = hayMas && ultimo ? `${ultimo.creadoEn.toISOString()}_${ultimo.id}` : null;

    return NextResponse.json({ reportes: pagina, siguiente });
  } catch (e) {
    return errorInterno(e);
  }
}

/** Crea un reporte. Siempre nace con estado "recibido". */
export async function POST(req: Request) {
  try {
    const huella = huellaDe(req);
    if (!huella) return error(400, "Falta el identificador de la app.", "sin_dispositivo");

    const cuerpo = await req.json().catch(() => null);
    const datos = esquemaReporte.safeParse(cuerpo);
    if (!datos.success) return errorValidacion(datos.error);
    const d = datos.data;

    if (await superoLimiteDiario(huella)) return error(429, MENSAJE_LIMITE, "limite_diario");

    const [categoria] = await db()
      .select({ id: categorias.id, activa: categorias.activa })
      .from(categorias)
      .where(eq(categorias.id, d.categoriaId));
    if (!categoria?.activa) return error(400, "La categoría no es válida.", "validacion");

    // Comprobamos que la foto realmente se subió y cumple las reglas.
    const foto = await datosDeObjeto(d.fotoClave);
    if (!foto) return error(400, "No encontramos la foto. Intenta enviarla de nuevo.", "sin_foto");
    if (foto.bytes > MAX_BYTES_FOTO) return error(400, "La foto pesa más de 5 MB.", "foto_grande");
    if (!(TIPOS_FOTO as readonly string[]).includes(foto.tipo)) {
      return error(400, "Solo se aceptan fotos JPEG, PNG o WebP.", "foto_formato");
    }

    const [nuevo] = await db()
      .insert(reportes)
      .values({
        categoriaId: d.categoriaId,
        descripcion: d.descripcion,
        latitud: d.latitud,
        longitud: d.longitud,
        direccionAproximada: d.direccionAproximada || null,
        fotoUrl: urlPublica(d.fotoClave),
        huellaDispositivo: huella.texto,
      })
      .returning({ id: reportes.id, folio: reportes.folio });

    return NextResponse.json({ id: nuevo!.id, folio: nuevo!.folio }, { status: 201 });
  } catch (e) {
    return errorInterno(e);
  }
}
