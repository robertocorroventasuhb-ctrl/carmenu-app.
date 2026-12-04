import Constants from "expo-constants";

/** Nombre visible de la app. Se define en app.config.ts (una sola línea) para cambiarlo fácil. */
export const NOMBRE_APP = Constants.expoConfig?.name ?? "Vista Carmelita";
export const LEMA = "Juntos mejoramos Ciudad del Carmen";

/**
 * Paleta de 4 colores, inspirada en los carteles de Ciudad del Carmen.
 * Fuera de estos 4 solo se usan blanco y grises (textos y bordes) y tonos claros de los mismos 4.
 */
export const PALETA = {
  morado: "#5B11A8",
  magenta: "#E0218A",
  amarillo: "#FFD60A",
  cian: "#00B4D8",
} as const;

export const C = {
  ...PALETA,
  // Tonos claros (fondos suaves) de los mismos colores.
  lila: "#F8E8FF",
  lilaMedio: "#F0D2FF",
  fondo: "#FBF7FE",
  amarilloClaro: "#FFF6CC",
  cianClaro: "#E0F7FF",
  magentaClaro: "#FDE7F2",
} as const;

/** Color de texto que se lee bien sobre un fondo de la paleta (morado en amarillo y cian, blanco en lo demás). */
export function textoSobre(fondo: string) {
  const f = fondo.toUpperCase();
  return f === PALETA.amarillo || f === PALETA.cian ? PALETA.morado : "#FFFFFF";
}

/** Degradado principal (encabezados y botones). */
export const DEGRADADO = [C.morado, C.magenta] as const;
/** Degradado del botón para reportar. */
export const DEGRADADO_AMARILLO = [C.amarillo, C.amarillo] as const;
