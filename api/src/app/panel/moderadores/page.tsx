import { asc } from "drizzle-orm";
import { db } from "@/db";
import { moderadores } from "@/db/schema";
import { MIN_CONTRASENA } from "@/lib/panel/contrasena";
import { fechaHora } from "@/lib/panel/formato";
import { requerirModerador } from "@/lib/panel/sesion";
import { alternarModerador, crearModerador, restablecerContrasena } from "../acciones";

const MENSAJES: Record<string, [string, string]> = {
  creado: ["ok", "Cuenta creada. Pásale su usuario y contraseña por un medio privado."],
  actualizado: ["ok", "Cuenta actualizada."],
  restablecida: ["ok", "Contraseña cambiada. Se cerraron sus sesiones abiertas."],
  usuario: ["error", "El usuario debe tener de 3 a 40 letras minúsculas, números, punto, guion o guion bajo."],
  nombre: ["error", "Escribe el nombre de la persona."],
  debil: ["error", `La contraseña debe tener al menos ${MIN_CONTRASENA} caracteres.`],
  existe: ["error", "Ya existe una cuenta con ese usuario."],
  propia: ["error", "No puedes desactivar tu propia cuenta."],
};

export default async function Moderadores({ searchParams }: { searchParams: Promise<{ aviso?: string; error?: string }> }) {
  const yo = await requerirModerador("admin");
  const p = await searchParams;
  const m = MENSAJES[p.aviso ?? p.error ?? ""];
  const cuentas = await db()
    .select({
      id: moderadores.id,
      usuario: moderadores.usuario,
      nombre: moderadores.nombre,
      rol: moderadores.rol,
      activo: moderadores.activo,
      ultimoAcceso: moderadores.ultimoAcceso,
    })
    .from(moderadores)
    .orderBy(asc(moderadores.id));

  return (
    <>
      <h1 className="titulo">Equipo de moderación</h1>
      {m ? <div className={`mensaje ${m[0]}`}>{m[1]}</div> : null}

      <div className="tarjeta" style={{ overflowX: "auto" }}>
        <table className="tabla">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Usuario</th>
              <th>Permisos</th>
              <th>Último acceso</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cuentas.map((c) => (
              <tr key={c.id} style={c.activo ? undefined : { opacity: 0.5 }}>
                <td>
                  {c.nombre}
                  {c.activo ? "" : " (desactivada)"}
                </td>
                <td>{c.usuario}</td>
                <td>{c.rol === "admin" ? "Administrador" : "Moderador"}</td>
                <td>{c.ultimoAcceso ? fechaHora(c.ultimoAcceso) : "Nunca"}</td>
                <td>
                  {c.id === yo.id ? (
                    <span style={{ color: "var(--suave)" }}>Tú</span>
                  ) : (
                    <div style={{ display: "grid", gap: 6 }}>
                      <form action={alternarModerador}>
                        <input type="hidden" name="id" value={c.id} />
                        <button className={`boton ${c.activo ? "secundario" : ""}`} type="submit">
                          {c.activo ? "Desactivar" : "Activar"}
                        </button>
                      </form>
                      <form action={restablecerContrasena} style={{ display: "flex", gap: 6 }}>
                        <input type="hidden" name="id" value={c.id} />
                        <input className="entrada" name="contrasena" type="text" placeholder="Contraseña nueva" minLength={MIN_CONTRASENA} required autoComplete="off" />
                        <button className="boton secundario" type="submit">
                          Cambiar
                        </button>
                      </form>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="tarjeta" style={{ maxWidth: 480 }}>
        <h2 className="sub">Agregar a alguien</h2>
        <form action={crearModerador}>
          <label className="campo">
            Nombre
            <input name="nombre" required maxLength={80} />
          </label>
          <label className="campo">
            Usuario
            <input name="usuario" required pattern="[a-z0-9._\-]{3,40}" maxLength={40} autoCapitalize="none" autoComplete="off" />
            <small>Minúsculas, sin espacios. Ejemplo: ana.lopez</small>
          </label>
          <label className="campo">
            Contraseña inicial
            <input name="contrasena" type="text" required minLength={MIN_CONTRASENA} autoComplete="off" />
            <small>Al menos {MIN_CONTRASENA} caracteres. La persona puede cambiarla en “Mi cuenta”.</small>
          </label>
          <label className="campo">
            Permisos
            <select name="rol" defaultValue="moderador">
              <option value="moderador">Moderador: revisa, oculta, borra y cambia estados</option>
              <option value="admin">Administrador: además maneja las cuentas</option>
            </select>
          </label>
          <button className="boton" type="submit">
            Crear cuenta
          </button>
        </form>
      </div>
    </>
  );
}
