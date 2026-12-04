/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        marca: { DEFAULT: "#8E1AAE", oscuro: "#5B11A8", claro: "#F8E8FF" },
        magenta: "#E0218A",
        amarillo: "#FFD60A",
        cian: "#00B4D8",
        verde: "#2BB673",
        morado: { profundo: "#3C0A63" },
      },
    },
  },
  plugins: [],
};
