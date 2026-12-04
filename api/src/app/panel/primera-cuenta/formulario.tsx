"use client";

import { useActionState } from "react";
import { crearPrimeraCuenta, type EstadoPrimeraCuenta } from "../acciones";

type Props = { minimo: number; minutos: number };

export function FormularioPrimeraCuenta({ minimo, minutos }: Props) {
  const [estado, accion, enviando] = useActionState<EstadoPrimeraCuenta, FormData>(crearPrimeraCuenta, {});
  const v = estado.valores;
  const errores: Record<string, string> = {
    codigo: "El código de instalación no es correcto.",
    usuario: "El usuario debe tener de 3 a 40 letras minúsculas o números (sin espacios ni acentos).",
    nombre: "Escribe tu nombre.",
    distintas: "Las dos contraseñas no son iguales. Escríbelas otra vez.",
    corta: `La contraseña debe tener al menos ${minimo} caracteres.`,
    bloqueado: `Demasiados intentos fallidos. Espera ${minutos} minutos e intenta de nuevo.`,
  };
  return (
    // key: tras un error React limpia el formulario; con la key nueva se vuelve a llenar con lo escrito.
    <form action={accion} key={JSON.stringify(estado)}>
      {estado.error ? <div className="mensaje error">{errores[estado.error]}</div> : null}
      <label className="campo">
        Código de instalación
        <input name="codigo" required maxLength={200} autoComplete="off" defaultValue={v?.codigo} />
      </label>
      <label className="campo">
        Tu nombre
        <input name="nombre" required maxLength={80} defaultValue={v?.nombre} />
      </label>
      <label className="campo">
        Usuario (para entrar)
        <input name="usuario" required maxLength={40} autoCapitalize="none" autoComplete="username" defaultValue={v?.usuario} />
      </label>
      <label className="campo">
        Contraseña (mínimo {minimo} caracteres, puede ser solo letras y números)
        <input name="contrasena" type="password" required minLength={minimo} maxLength={200} autoComplete="new-password" />
      </label>
      <label className="campo">
        Repite la contraseña
        <input name="contrasena2" type="password" required minLength={minimo} maxLength={200} autoComplete="new-password" />
      </label>
      <button className="boton" type="submit" style={{ width: "100%" }} disabled={enviando}>
        {enviando ? "Creando…" : "Crear cuenta y entrar"}
      </button>
    </form>
  );
}
