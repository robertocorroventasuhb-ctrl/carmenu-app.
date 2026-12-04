/** Reglas compartidas de la API. */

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

// Avisos de contenido inapropiado: un aviso por teléfono por reporte, y tope diario.
export const LIMITE_DIARIO_AVISOS_DISPOSITIVO = 10;
export const LIMITE_DIARIO_AVISOS_IP = 40;
// Con esta cantidad de avisos de teléfonos distintos, el reporte se oculta solo hasta que alguien lo revise.
export const AVISOS_PARA_OCULTAR = 3;

// En público la ubicación se redondea a una cuadrícula de 0.00025° (unos 28 m en Ciudad del Carmen),
// para no revelar el punto exacto donde estaba la persona. El panel ve el punto exacto.
export const PASO_UBICACION_PUBLICA = 0.00025;

// Cuánto se guardan los hashes de teléfono y red de reportes y avisos antes de borrarlos.
export const DIAS_CONSERVAR_HUELLAS = 90;
