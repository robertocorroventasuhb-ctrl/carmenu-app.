import { revisarConexion } from "@/lib/r2";
import { requerirModerador } from "@/lib/panel/sesion";

/** Solo admin: comprueba que las fotos se guarden en Cloudflare R2. Cada visita repite la prueba. */
export default async function Fotos() {
  await requerirModerador("admin");
  const pasos = await revisarConexion();
  const todoBien = pasos.length === 4 && pasos.every((p) => p.ok);

  return (
    <>
      <h1 className="titulo">Conexión de fotos</h1>
      <div className={`mensaje ${todoBien ? "ok" : "error"}`}>
        {todoBien
          ? "Todo listo: las fotos de los reportes se guardan en Cloudflare R2."
          : "Las fotos todavía no se pueden guardar. Mira abajo qué paso falló."}
      </div>
      <div className="tarjeta">
        {pasos.map((p) => (
          <div key={p.nombre} className="aviso-item" style={{ display: "flex", gap: 12 }}>
            <span style={{ fontSize: 20, lineHeight: "22px" }}>{p.ok ? "✅" : "❌"}</span>
            <div>
              <strong>{p.nombre}</strong>
              <div style={{ color: "var(--suave)" }}>{p.detalle}</div>
            </div>
          </div>
        ))}
      </div>
      <p style={{ color: "var(--suave)", fontSize: 14 }}>
        Si cambias algún dato en Vercel, vuelve a publicar (Redeploy) y recarga esta página.
      </p>
    </>
  );
}
