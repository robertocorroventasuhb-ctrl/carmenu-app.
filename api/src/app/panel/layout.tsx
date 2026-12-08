import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { NOMBRE_APP } from "@/lib/legal";
import { moderadorActual } from "@/lib/panel/sesion";
import { salir } from "./acciones";
import "./panel.css";

export const metadata: Metadata = {
  title: `Panel de moderación · ${NOMBRE_APP}`,
  robots: { index: false, follow: false },
  // Permite "Agregar a pantalla de inicio" (teléfono) o "Instalar" (compu) como acceso directo.
  manifest: "/panel/manifest.webmanifest",
  icons: { icon: "/panel/icono-192.png", apple: "/panel/icono-apple.png" },
  appleWebApp: { capable: true, title: "Moderación", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#5B11A8" };

export const dynamic = "force-dynamic";

export default async function LayoutPanel({ children }: { children: ReactNode }) {
  const yo = await moderadorActual();
  return (
    <div className="panel">
      <header className="barra">
        <div className="barra-dentro">
          <Link href="/panel" className="logo">
            {NOMBRE_APP} · Moderación
          </Link>
          {yo ? (
            <nav>
              <Link href="/panel">Reportes</Link>
              <Link href="/panel/bitacora">Bitácora</Link>
              {yo.rol === "admin" ? <Link href="/panel/moderadores">Moderadores</Link> : null}
              {yo.rol === "admin" ? <Link href="/panel/fotos">Fotos</Link> : null}
              <Link href="/panel/cuenta">Mi cuenta</Link>
              <form action={salir}>
                <button type="submit">Salir</button>
              </form>
              <span className="quien">{yo.nombre}</span>
            </nav>
          ) : null}
        </div>
      </header>
      <main className="contenido">{children}</main>
    </div>
  );
}
