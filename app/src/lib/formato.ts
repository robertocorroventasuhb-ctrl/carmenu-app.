import type { Estado } from "./tipos";

export const ESTADOS: { valor: Estado; etiqueta: string; color: string; fondo: string }[] = [
  { valor: "recibido", etiqueta: "Recibido", color: "#1864AB", fondo: "#E7F5FF" },
  { valor: "en_proceso", etiqueta: "En proceso", color: "#E67700", fondo: "#FFF9DB" },
  { valor: "resuelto", etiqueta: "Resuelto", color: "#2B8A3E", fondo: "#EBFBEE" },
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
