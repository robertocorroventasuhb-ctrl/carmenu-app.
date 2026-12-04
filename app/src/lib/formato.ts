import type { Estado } from "./tipos";

export const ESTADOS: { valor: Estado; etiqueta: string; color: string; fondo: string }[] = [
  { valor: "recibido", etiqueta: "Registrado", color: "#5B11A8", fondo: "#E0F7FF" },
  { valor: "en_proceso", etiqueta: "En proceso", color: "#5B11A8", fondo: "#FFF6CC" },
  { valor: "resuelto", etiqueta: "Concluido", color: "#5B11A8", fondo: "#E0F7FF" },
];

export function infoEstado(estado: Estado) {
  return ESTADOS.find((e) => e.valor === estado) ?? ESTADOS[0]!;
}

const formatoFecha = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function fecha(iso: string) {
  return formatoFecha.format(new Date(iso));
}

export function fechaCorta(iso: string) {
  return new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short" }).format(new Date(iso));
}

/** Folio con ceros a la izquierda: 123 → "#000123". */
export function folio(n: number) {
  return `#${String(n).padStart(6, "0")}`;
}
