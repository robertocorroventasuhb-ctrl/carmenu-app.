import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { NOMBRE_APP } from "@/lib/legal";
import { moderadorActual } from "@/lib/panel/sesion";
import { salir } from "./acciones";
import "./panel.css";

export const metadata: Metadata = {
  title: `Panel de moderación · ${NOMBRE_APP}`,
  robots: { index: false, follow: false },
};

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
