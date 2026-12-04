import type { Estado, Visibilidad } from "@/db/schema";

const ZONA = "America/Merida"; // Hora de Campeche.

export function fechaHora(d: Date | string) {
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: ZONA }).format(new Date(d));
}

export const NOMBRE_ESTADO: Record<Estado, string> = {
  recibido: "Registrado",
  en_proceso: "En proceso",
  resuelto: "Concluido",
};

export const CLASE_ESTADO: Record<Estado, string> = {
  recibido: "gris",
  en_proceso: "alerta",
  resuelto: "ok",
};

export const NOMBRE_VISIBILIDAD: Record<Visibilidad, string> = {
  publico: "Público",
  oculto_auto: "Oculto por avisos",
  oculto: "Oculto",
};

export const CLASE_VISIBILIDAD: Record<Visibilidad, string> = {
  publico: "ok",
  oculto_auto: "peligro",
  oculto: "peligro",
};

export const NOMBRE_ACCION: Record<string, string> = {
  ocultar: "Ocultó el reporte",
  publicar: "Volvió a publicar el reporte",
  revisado: "Marcó los avisos como revisados",
  estado: "Cambió el estado",
  borrar: "Borró el reporte",
  oculto_auto: "Se ocultó solo por avisos",
};

/** Folio con ceros a la izquierda: 123 → "#000123". Igual que en la app. */
export function folio(n: number) {
  return `#${String(n).padStart(6, "0")}`;
}

/** Texto legible sobre un color de la paleta: morado sobre amarillo y cian, blanco sobre morado y magenta. */
export function textoSobre(fondo: string) {
  const f = fondo.toUpperCase();
  return f === "#FFD60A" || f === "#00B4D8" ? "#5B11A8" : "#FFFFFF";
}
