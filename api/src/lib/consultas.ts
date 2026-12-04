import { sql } from "drizzle-orm";
import { categorias, reportes } from "@/db/schema";
import { PASO_UBICACION_PUBLICA as PASO } from "./reglas";

/** Redondea una coordenada a la cuadrícula pública. */
const redondeada = (col: typeof reportes.latitud | typeof reportes.longitud) =>
  sql<number>`(round(${col} / ${sql.raw(String(PASO))}) * ${sql.raw(String(PASO))})::float8`.mapWith(Number);

/** Solo los reportes visibles al público. */
export const esPublico = sql`${reportes.visibilidad} = 'publico'`;

/** Campos públicos de un reporte. La huella nunca se incluye y la ubicación va redondeada. */
export const camposPublicos = {
  id: reportes.id,
  folio: reportes.folio,
  descripcion: reportes.descripcion,
  latitud: redondeada(reportes.latitud),
  longitud: redondeada(reportes.longitud),
  direccionAproximada: reportes.direccionAproximada,
  fotoUrl: reportes.fotoUrl,
  estado: reportes.estado,
  creadoEn: reportes.creadoEn,
  votos: sql<number>`(SELECT count(*) FROM votos WHERE votos.reporte_id = ${reportes.id})::int`.mapWith(Number),
  categoria: {
    id: categorias.id,
    nombre: categorias.nombre,
    color: categorias.color,
  },
};
