import { redirect } from "next/navigation";
import { MIN_CONTRASENA } from "@/lib/panel/contrasena";
import { hayModeradores } from "@/lib/panel/primera-cuenta";
import { moderadorActual, MINUTOS_VENTANA } from "@/lib/panel/sesion";
import { crearPrimeraCuenta } from "../acciones";

const ERRORES: Record<string, string> = {
  codigo: "El código de instalación no es correcto.",
  usuario: "El usuario debe tener de 3 a 40 letras minúsculas, números, punto, guion o guion bajo.",
  nombre: "Escribe tu nombre.",
  distintas: "Las dos contraseñas no son iguales.",
  corta: `La contraseña debe tener al menos ${MIN_CONTRASENA} caracteres.`,
  bloqueado: `Demasiados intentos fallidos. Espera ${MINUTOS_VENTANA} minutos e intenta de nuevo.`,
};

/**
 * Crea la primera cuenta de administrador desde el navegador, sin terminal.
 * Solo funciona mientras no exista ninguna cuenta y pide el código PANEL_CODIGO_INICIAL.
 */
export default async function PrimeraCuenta({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await moderadorActual()) redirect("/panel");
  if (await hayModeradores()) redirect("/panel/entrar");
  const { error } = await searchParams;
  const configurado = Boolean(process.env.PANEL_CODIGO_INICIAL?.trim());
  return (
    <div className="entrada-caja">
      <div className="tarjeta">
        <h1 className="titulo">Crear la cuenta de administrador</h1>
        {!configurado ? (
          <div className="mensaje error">
            Falta la variable PANEL_CODIGO_INICIAL en Vercel. Agrégala y vuelve a desplegar.
          </div>
        ) : (
          <>
            <p style={{ marginTop: -8, color: "var(--suave)", fontSize: 14 }}>
              Esta página solo sirve una vez: después de crear la primera cuenta deja de existir.
            </p>
            {error && ERRORES[error] ? <div className="mensaje error">{ERRORES[error]}</div> : null}
            <form action={crearPrimeraCuenta}>
              <label className="campo">
                Código de instalación
                <input name="codigo" required maxLength={200} autoComplete="off" />
              </label>
              <label className="campo">
                Tu nombre
                <input name="nombre" required maxLength={80} />
              </label>
              <label className="campo">
                Usuario (para entrar)
                <input name="usuario" required maxLength={40} autoCapitalize="none" autoComplete="username" />
              </label>
              <label className="campo">
                Contraseña (mínimo {MIN_CONTRASENA} caracteres)
                <input name="contrasena" type="password" required maxLength={200} autoComplete="new-password" />
              </label>
              <label className="campo">
                Repite la contraseña
                <input name="contrasena2" type="password" required maxLength={200} autoComplete="new-password" />
              </label>
              <button className="boton" type="submit" style={{ width: "100%" }}>
                Crear cuenta y entrar
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
