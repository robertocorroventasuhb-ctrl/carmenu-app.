import { redirect } from "next/navigation";
import { MIN_CONTRASENA } from "@/lib/panel/contrasena";
import { hayModeradores } from "@/lib/panel/primera-cuenta";
import { moderadorActual, MINUTOS_VENTANA } from "@/lib/panel/sesion";
import { FormularioPrimeraCuenta } from "./formulario";

/**
 * Crea la primera cuenta de administrador desde el navegador, sin terminal.
 * Solo funciona mientras no exista ninguna cuenta y pide el código PANEL_CODIGO_INICIAL.
 */
export default async function PrimeraCuenta() {
  if (await moderadorActual()) redirect("/panel");
  if (await hayModeradores()) redirect("/panel/entrar");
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
            <FormularioPrimeraCuenta minimo={MIN_CONTRASENA} minutos={MINUTOS_VENTANA} />
          </>
        )}
      </div>
    </div>
  );
}
