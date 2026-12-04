import type { Estado } from "./tipos";

export const ESTADOS: { valor: Estado; etiqueta: string; color: string; fondo: string }[] = [
  { valor: "recibido", etiqueta: "Registrado", color: "#0077B6", fondo: "#E0F7FF" },
  { valor: "en_proceso", etiqueta: "En proceso", color: "#B26A00", fondo: "#FFF4C2" },
  { valor: "resuelto", etiqueta: "Concluido", color: "#1E8E4F", fondo: "#E3F9EC" },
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
