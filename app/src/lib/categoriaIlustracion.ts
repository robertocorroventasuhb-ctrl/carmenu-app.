/** Ilustración de cada categoría (estilo cartel, colores de la marca). Las nuevas usan la de "Otro". */
export function ilustracionCategoria(nombre: string): number {
  const n = nombre.toLowerCase();
  if (n.includes("bache")) return require("../../assets/categorias/bache.png");
  if (n.includes("poste")) return require("../../assets/categorias/poste.png");
  if (n.includes("agua") || n.includes("fuga") || n.includes("drenaje")) return require("../../assets/categorias/agua.png");
  if (n.includes("alumbrado") || n.includes("luz") || n.includes("lámpara")) return require("../../assets/categorias/luz.png");
  if (n.includes("basura")) return require("../../assets/categorias/basura.png");
  return require("../../assets/categorias/otro.png");
}
