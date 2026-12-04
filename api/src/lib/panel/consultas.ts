import { and, desc, eq, ne, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { categorias, reportes, type Estado } from "@/db/schema";

/** Avisos que llegaron después de la última revisión. */
export const avisosPendientes = sql<number>`(
  SELECT count(*) FROM avisos_contenido a
  WHERE a.reporte_id = ${reportes.id}
    AND (${reportes.revisadoEn} IS NULL OR a.creado_en > ${reportes.revisadoEn})
)::int`.mapWith(Number);

export const avisosTotales = sql<number>`(SELECT count(*) FROM avisos_contenido a WHERE a.reporte_id = ${reportes.id})::int`.mapWith(Number);
export const totalVotos = sql<number>`(SELECT count(*) FROM votos v WHERE v.reporte_id = ${reportes.id})::int`.mapWith(Number);

export const VISTAS = ["revisar", "todos", "ocultos"] as const;
export type Vista = (typeof VISTAS)[number];

const condicionPorRevisar = or(eq(reportes.visibilidad, "oculto_auto"), sql`${avisosPendientes} > 0`);

function condicionVista(vista: Vista): SQL | undefined {
  if (vista === "revisar") return condicionPorRevisar;
  if (vista === "ocultos") return ne(reportes.visibilidad, "publico");
  return undefined;
}

export const POR_PAGINA = 30;

export async function listaPanel(vista: Vista, estado: Estado | undefined, pagina: number, numFolio?: number) {
  const filas = await db()
    .select({
      id: reportes.id,
      folio: reportes.folio,
      descripcion: reportes.descripcion,
      fotoUrl: reportes.fotoUrl,
      estado: reportes.estado,
      visibilidad: reportes.visibilidad,
      creadoEn: reportes.creadoEn,
      direccion: reportes.direccionAproximada,
      categoria: categorias.nombre,
      color: categorias.color,
      avisosPendientes,
      votos: totalVotos,
    })
    .from(reportes)
    .innerJoin(categorias, eq(reportes.categoriaId, categorias.id))
    .where(
      // Buscar por folio ignora los demás filtros.
      numFolio
        ? eq(reportes.folio, numFolio)
        : and(condicionVista(vista), estado ? eq(reportes.estado, estado) : undefined),
    )
    // En "por revisar" van primero los que más avisos tienen.
    .orderBy(...(vista === "revisar" ? [desc(avisosPendientes)] : []), desc(reportes.creadoEn))
    .limit(POR_PAGINA + 1)
    .offset((pagina - 1) * POR_PAGINA);
  return { filas: filas.slice(0, POR_PAGINA), hayMas: filas.length > POR_PAGINA };
}

export async function cuantosPorRevisar() {
  const [f] = await db()
    .select({ n: sql<number>`count(*)::int`.mapWith(Number) })
    .from(reportes)
    .where(condicionPorRevisar);
  return f?.n ?? 0;
}
