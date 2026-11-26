import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "CarmenU",
  description: "Reportes ciudadanos de Ciudad del Carmen, Campeche.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-MX">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
          color: "#1f2937",
          background: "#ffffff",
          lineHeight: 1.6,
        }}
      >
        {children}
      </body>
    </html>
  );
}
