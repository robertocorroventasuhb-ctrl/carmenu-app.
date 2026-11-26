/** Reglas compartidas de la Etapa 1. */

// Rectángulo aproximado alrededor de Ciudad del Carmen, Campeche.
export const LIMITES_CARMEN = {
  latMin: 18.5,
  latMax: 18.8,
  lngMin: -92.0,
  lngMax: -91.6,
} as const;

export const MAX_DESCRIPCION = 280;
export const MAX_MOTIVO = 500;

export const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp"] as const;
export type TipoFoto = (typeof TIPOS_FOTO)[number];
export const EXTENSION_FOTO: Record<TipoFoto, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
export const MAX_BYTES_FOTO = 5 * 1024 * 1024;

export const LIMITE_DIARIO_DISPOSITIVO = 5;
// Límite de apoyo por IP: más alto, porque muchas personas comparten IP en redes móviles.
export const LIMITE_DIARIO_IP = 30;
