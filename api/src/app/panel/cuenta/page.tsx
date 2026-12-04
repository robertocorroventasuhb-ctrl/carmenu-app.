import { MIN_CONTRASENA } from "@/lib/panel/contrasena";
import { requerirModerador } from "@/lib/panel/sesion";
import { cambiarMiContrasena } from "../acciones";

const MENSAJES: Record<string, [string, string]> = {
  cambiada: ["ok", "Tu contraseña cambió. Se cerraron tus sesiones en otros equipos."],
  actual: ["error", "La contraseña actual no es correcta."],
  distintas: ["error", "Las contraseñas nuevas no coinciden."],
  debil: ["error", `La contraseña nueva debe tener al menos ${MIN_CONTRASENA} caracteres.`],
};

export default async function Cuenta({ searchParams }: { searchParams: Promise<{ aviso?: string; error?: string }> }) {
  const yo = await requerirModerador();
  const p = await searchParams;
  const m = MENSAJES[p.aviso ?? p.error ?? ""];
  return (
    <>
      <h1 className="titulo">Mi cuenta</h1>
      {m ? <div className={`mensaje ${m[0]}`}>{m[1]}</div> : null}
      <div className="tarjeta" style={{ maxWidth: 480 }}>
        <p style={{ marginTop: 0 }}>
          {yo.nombre} · usuario <strong>{yo.usuario}</strong> · {yo.rol === "admin" ? "Administrador" : "Moderador"}
        </p>
        <h2 className="sub">Cambiar contraseña</h2>
        <form action={cambiarMiContrasena}>
          <label className="campo">
            Contraseña actual
            <input name="actual" type="password" required autoComplete="current-password" />
          </label>
          <label className="campo">
            Contraseña nueva
            <input name="nueva" type="password" required minLength={MIN_CONTRASENA} autoComplete="new-password" />
            <small>Al menos {MIN_CONTRASENA} caracteres. Una frase larga es más fácil de recordar y más segura.</small>
          </label>
          <label className="campo">
            Repite la contraseña nueva
            <input name="repetida" type="password" required minLength={MIN_CONTRASENA} autoComplete="new-password" />
          </label>
          <button className="boton" type="submit">
            Guardar
          </button>
        </form>
      </div>
    </>
  );
}
