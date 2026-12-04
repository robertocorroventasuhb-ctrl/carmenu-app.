import type { NextConfig } from "next";

const desarrollo = process.env.NODE_ENV !== "production";

// Encabezados de seguridad para todas las respuestas.
const comunes = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

// Política de contenido para las páginas web (panel, privacidad, reglas).
const csp = [
  "default-src 'self'",
  `img-src 'self' https: data:${desarrollo ? " http:" : ""}`,
  `script-src 'self' 'unsafe-inline'${desarrollo ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:ruta*", headers: [...comunes, { key: "Content-Security-Policy", value: csp }] },
      // El panel nunca se guarda en caché ni lo indexan buscadores.
      {
        source: "/panel/:ruta*",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default nextConfig;
