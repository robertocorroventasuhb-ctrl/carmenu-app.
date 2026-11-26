/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        marca: { DEFAULT: "#0B7285", oscuro: "#095C6B", claro: "#E3FAFC" },
      },
    },
  },
  plugins: [],
};
