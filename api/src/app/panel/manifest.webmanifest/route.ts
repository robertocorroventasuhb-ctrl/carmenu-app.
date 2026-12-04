import { NOMBRE_APP } from "@/lib/legal";

/**
 * Manifiesto para instalar el panel como app (acceso directo en el teléfono o la compu).
 * Solo abre el panel: la sesión y los permisos siguen igual que en el navegador.
 */
export function GET() {
  const manifiesto = {
    name: `${NOMBRE_APP} · Moderación`,
    short_name: "Moderación",
    description: `Panel de moderación de ${NOMBRE_APP}`,
    id: "/panel",
    start_url: "/panel",
    scope: "/panel",
    display: "standalone",
    background_color: "#FBF7FE",
    theme_color: "#5B11A8",
    lang: "es-MX",
    icons: [
      { src: "/panel/icono-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/panel/icono-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/panel/icono-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return new Response(JSON.stringify(manifiesto), {
    headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" },
  });
}
