import { redirect } from "next/navigation";
import { moderadorActual, MINUTOS_VENTANA } from "@/lib/panel/sesion";
import { NOMBRE_APP } from "@/lib/legal";
import { hayModeradores } from "@/lib/panel/primera-cuenta";
import { entrar } from "../acciones";

const ERRORES: Record<string, string> = {
  datos: "Usuario o contraseña incorrectos.",
  bloqueado: `Demasiados intentos fallidos. Espera ${MINUTOS_VENTANA} minutos e intenta de nuevo.`,
};

export default async function Entrar({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await moderadorActual()) redirect("/panel");
  if (!(await hayModeradores())) redirect("/panel/primera-cuenta");
  const { error } = await searchParams;
  return (
    <div className="entrada-caja">
      <div className="tarjeta">
        <h1 className="titulo">Entrar al panel</h1>
        <p style={{ marginTop: -8, color: "var(--suave)", fontSize: 14 }}>Solo para el equipo de moderación de {NOMBRE_APP}.</p>
        {error && ERRORES[error] ? <div className="mensaje error">{ERRORES[error]}</div> : null}
        <form action={entrar}>
          <label className="campo">
            Usuario
            <input name="usuario" autoComplete="username" required maxLength={40} autoCapitalize="none" />
          </label>
          <label className="campo">
            Contraseña
            <input name="contrasena" type="password" autoComplete="current-password" required maxLength={200} />
          </label>
          <button className="boton" type="submit" style={{ width: "100%" }}>
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}
