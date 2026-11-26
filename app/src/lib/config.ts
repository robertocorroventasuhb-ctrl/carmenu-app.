export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/$/, "");

// Rectángulo válido alrededor de Ciudad del Carmen (el mismo que valida la API).
export const LIMITES_CARMEN = {
  latMin: 18.5,
  latMax: 18.8,
  lngMin: -92.0,
  lngMax: -91.6,
} as const;

export const CENTRO_CARMEN = { latitude: 18.6456, longitude: -91.8233 };

export const REGION_CARMEN = {
  ...CENTRO_CARMEN,
  latitudeDelta: 0.09,
  longitudeDelta: 0.09,
};

export const MAX_DESCRIPCION = 280;
export const MAX_BYTES_FOTO = 5 * 1024 * 1024;
export const LADO_LARGO_FOTO = 1600;
export const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp"];

export function dentroDeCarmen(lat: number, lng: number) {
  const L = LIMITES_CARMEN;
  return lat >= L.latMin && lat <= L.latMax && lng >= L.lngMin && lng <= L.lngMax;
}
