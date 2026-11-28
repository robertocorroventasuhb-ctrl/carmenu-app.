import type Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";

type Icono = ComponentProps<typeof Ionicons>["name"];

/** Ícono para cada categoría según su nombre. Las categorías nuevas usan uno genérico. */
export function iconoCategoria(nombre: string): Icono {
  const n = nombre.toLowerCase();
  if (n.includes("bache")) return "warning";
  if (n.includes("poste")) return "flash";
  if (n.includes("agua") || n.includes("fuga")) return "water";
  if (n.includes("alumbrado") || n.includes("luz") || n.includes("lámpara")) return "bulb";
  return "ellipsis-horizontal-circle";
}
