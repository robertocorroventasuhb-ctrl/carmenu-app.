import * as SecureStore from "expo-secure-store";
import { Linking, Platform } from "react-native";
import { API_URL } from "./config";

/**
 * Versión de las reglas de uso y del aviso de privacidad que la persona aceptó.
 * Súbela cuando cambien de fondo: la app volverá a pedir que las acepten.
 */
export const VERSION_REGLAS = "2026-12-04";
const CLAVE = "carmenu.reglas";

async function leer() {
  if (Platform.OS === "web") return globalThis.localStorage?.getItem(CLAVE) ?? null;
  return SecureStore.getItemAsync(CLAVE);
}

export async function reglasAceptadas() {
  try {
    return (await leer()) === VERSION_REGLAS;
  } catch {
    return false;
  }
}

export async function aceptarReglas() {
  try {
    if (Platform.OS === "web") globalThis.localStorage?.setItem(CLAVE, VERSION_REGLAS);
    else await SecureStore.setItemAsync(CLAVE, VERSION_REGLAS);
  } catch {
    // Si no se pudo guardar, se volverán a mostrar la próxima vez; no es grave.
  }
}

export const URL_PRIVACIDAD = `${API_URL}/privacidad`;
export const URL_REGLAS = `${API_URL}/terminos`;

export function abrir(url: string) {
  Linking.openURL(url).catch(() => {});
}
