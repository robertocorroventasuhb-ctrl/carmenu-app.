import Constants from "expo-constants";

/** Nombre visible de la app. Se define en app.config.ts (una sola línea) para cambiarlo fácil. */
export const NOMBRE_APP = Constants.expoConfig?.name ?? "Vista Carmelita";
export const LEMA = "Juntos mejoramos Ciudad del Carmen";

/**
 * Paleta inspirada en los carteles de Ciudad del Carmen: degradado de morado a magenta,
 * amarillo brillante, y acentos cian y verde.
 */
export const C = {
  moradoProfundo: "#3C0A63",
  morado: "#5B11A8",
  violeta: "#8E1AAE",
  magenta: "#E0218A",
  rosa: "#FF4FA3",
  amarillo: "#FFD60A",
  amarilloOscuro: "#F2A900",
  cian: "#00B4D8",
  verde: "#2BB673",
  lila: "#F8E8FF",
  lilaMedio: "#F0D2FF",
  fondo: "#FBF7FE",
} as const;

/** Degradado principal (encabezados y botones). */
export const DEGRADADO = [C.morado, C.violeta, C.magenta] as const;
/** Degradado del botón para reportar. */
export const DEGRADADO_AMARILLO = ["#FFE45C", C.amarillo, "#FFC300"] as const;
