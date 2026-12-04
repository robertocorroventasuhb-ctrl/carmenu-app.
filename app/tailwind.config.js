/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Paleta de 4 colores (ver src/lib/marca.ts). "marca" es el morado.
        marca: { DEFAULT: "#5B11A8", oscuro: "#5B11A8", claro: "#F8E8FF" },
        morado: "#5B11A8",
        magenta: "#E0218A",
        amarillo: "#FFD60A",
        cian: "#00B4D8",
      },
    },
  },
  plugins: [],
};
