import { sql } from "drizzle-orm";
import { categorias, reportes } from "@/db/schema";

/** Campos públicos de un reporte. La huella nunca se incluye. */
export const camposPublicos = {
  id: reportes.id,
  descripcion: reportes.descripcion,
  latitud: reportes.latitud,
  longitud: reportes.longitud,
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
