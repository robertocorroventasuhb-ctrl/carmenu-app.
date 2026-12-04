import * as Location from "expo-location";

export type Punto = { latitude: number; longitude: number };

/**
 * Pide el permiso de ubicación (solo cuando se necesita) y devuelve la posición actual,
 * o null si la persona no da el permiso o no se pudo obtener.
 */
export async function ubicacionActual(): Promise<{ punto: Punto | null; permiso: boolean }> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") return { punto: null, permiso: false };
  try {
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    return { punto: { latitude: pos.coords.latitude, longitude: pos.coords.longitude }, permiso: true };
  } catch {
    return { punto: null, permiso: true };
  }
}

/** Dirección aproximada por geocodificación inversa. Devuelve null si no se pudo. */
export async function direccionAproximada(p: Punto): Promise<string | null> {
  try {
    const [d] = await Location.reverseGeocodeAsync(p);
    if (!d) return null;
    // Sin número de casa: la dirección es pública y no debe ser más exacta que el punto redondeado del mapa.
    const partes = [d.street, d.district, d.city].filter((x): x is string => !!x && x.trim() !== "");
    const unicas = partes.filter((x, i) => partes.indexOf(x) === i);
    return unicas.length ? unicas.join(", ").slice(0, 300) : null;
  } catch {
    return null;
  }
}
