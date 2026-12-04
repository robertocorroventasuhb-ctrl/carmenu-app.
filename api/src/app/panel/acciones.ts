"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { avisosContenido, ESTADOS, moderadores, reportes, sesiones, votos, type Estado } from "@/db/schema";
import { hashIp } from "@/lib/huella";
import { registrar } from "@/lib/moderacion";
import { cifrarContrasena, contrasenaCorrecta, HASH_FALSO, problemaContrasena } from "@/lib/panel/contrasena";
import { codigoInicialCorrecto } from "@/lib/panel/primera-cuenta";
import {
  anotarFallo,
  cerrarSesion,
  demasiadosIntentos,
  iniciarSesion,
  peticionActual,
  requerirModerador,
} from "@/lib/panel/sesion";
import { borrarFoto } from "@/lib/r2";
import { esquemaUuid } from "@/lib/validacion";

const texto = (f: FormData, campo: string) => String(f.get(campo) ?? "").trim();
const FORMATO_USUARIO = /^[a-z0-9._-]{3,40}$/;

function idReporte(f: FormData) {
  const id = texto(f, "id");
  if (!esquemaUuid.safeParse(id).success) redirect("/panel");
  return id;
}

/** Vuelve al detalle del reporte con un mensaje corto. */
function volver(id: string, aviso: string): never {
  redirect(`/panel/reportes/${id}?aviso=${aviso}`);
}

// ─── Acceso ─────────────────────────────────────────────────────────────────

export async function entrar(f: FormData) {
  const usuario = texto(f, "usuario").toLowerCase().slice(0, 40);
  const contrasena = String(f.get("contrasena") ?? "");
  const ip = hashIp(await peticionActual());

  if (await demasiadosIntentos(ip, usuario)) redirect("/panel/entrar?error=bloqueado");

  const [m] = await db()
    .select({ id: moderadores.id, contrasena: moderadores.contrasena, activo: moderadores.activo })
    .from(moderadores)
    .where(eq(moderadores.usuario, usuario));
  // Siempre comparamos algo, para que tarde lo mismo exista o no el usuario.
  const ok = await contrasenaCorrecta(contrasena, m?.contrasena ?? HASH_FALSO);
  if (!m || !m.activo || !ok) {
    await anotarFallo(ip, usuario);
    redirect("/panel/entrar?error=datos");
  }
  await iniciarSesion(m.id);
  redirect("/panel");
}

export type EstadoPrimeraCuenta = {
  error?: "codigo" | "usuario" | "nombre" | "distintas" | "corta" | "bloqueado";
  /** Lo que la persona escribió (menos las contraseñas), para no borrar el formulario si hay un error. */
  valores?: { codigo: string; nombre: string; usuario: string };
};

/** Primera cuenta de administrador (solo si todavía no hay ninguna). */
export async function crearPrimeraCuenta(_previo: EstadoPrimeraCuenta, f: FormData): Promise<EstadoPrimeraCuenta> {
  const valores = {
    codigo: texto(f, "codigo").slice(0, 200),
    nombre: texto(f, "nombre").slice(0, 80),
    usuario: texto(f, "usuario").toLowerCase().slice(0, 40),
  };
  const fallo = (error: EstadoPrimeraCuenta["error"]): EstadoPrimeraCuenta => ({ error, valores });
  const ip = hashIp(await peticionActual());
  if (await demasiadosIntentos(ip, "")) return fallo("bloqueado");
  if (!codigoInicialCorrecto(valores.codigo)) {
    await anotarFallo(ip, "");
    return fallo("codigo");
  }
  const { usuario, nombre } = valores;
  const contrasena = String(f.get("contrasena") ?? "");
  if (!nombre) return fallo("nombre");
  if (!FORMATO_USUARIO.test(usuario)) return fallo("usuario");
  if (problemaContrasena(contrasena)) return fallo("corta");
  if (contrasena !== String(f.get("contrasena2") ?? "")) return fallo("distintas");

  const hash = await cifrarContrasena(contrasena);
  // Inserta solo si la tabla sigue vacía, en una sola instrucción (evita que se creen dos a la vez).
  const filas = await db().execute(sql`
    insert into moderadores (usuario, nombre, contrasena, rol)
    select ${usuario}, ${nombre}, ${hash}, 'admin'
    where not exists (select 1 from moderadores)
    returning id`);
  const id = (filas as unknown as { rows: { id: number }[] }).rows?.[0]?.id;
  if (!id) redirect("/panel/entrar");
  await iniciarSesion(id);
  redirect("/panel");
}

export async function salir() {
  await cerrarSesion();
  redirect("/panel/entrar");
}

// ─── Reportes ───────────────────────────────────────────────────────────────

export async function ocultar(f: FormData) {
  const yo = await requerirModerador();
  const id = idReporte(f);
  const motivo = texto(f, "motivo").slice(0, 300);
  await db()
    .update(reportes)
    .set({ visibilidad: "oculto", revisadoEn: new Date() })
    .where(eq(reportes.id, id));
  await registrar(yo.id, id, "ocultar", motivo || undefined);
  volver(id, "ocultado");
}

/** Vuelve a publicar el reporte. Los avisos anteriores quedan como revisados. */
export async function publicar(f: FormData) {
  const yo = await requerirModerador();
  const id = idReporte(f);
  await db()
    .update(reportes)
    .set({ visibilidad: "publico", revisadoEn: new Date() })
    .where(eq(reportes.id, id));
  await registrar(yo.id, id, "publicar");
  volver(id, "publicado");
}

/** Marca los avisos como revisados sin cambiar nada más (el reporte está bien). */
export async function marcarRevisado(f: FormData) {
  const yo = await requerirModerador();
  const id = idReporte(f);
  await db().update(reportes).set({ revisadoEn: new Date() }).where(eq(reportes.id, id));
  await registrar(yo.id, id, "revisado");
  volver(id, "revisado");
}

export async function cambiarEstado(f: FormData) {
  const yo = await requerirModerador();
  const id = idReporte(f);
  const estado = texto(f, "estado") as Estado;
  if (!(ESTADOS as readonly string[]).includes(estado)) volver(id, "error");
  const cambiados = await db()
    .update(reportes)
    .set({ estado })
    .where(and(eq(reportes.id, id), ne(reportes.estado, estado)))
    .returning({ id: reportes.id });
  if (cambiados.length) await registrar(yo.id, id, "estado", estado);
  volver(id, "estado");
}

/** Borra el reporte, sus votos, sus avisos y su foto. No se puede deshacer. */
export async function borrar(f: FormData) {
  const yo = await requerirModerador();
  const id = idReporte(f);
  if (texto(f, "confirmar") !== "si") volver(id, "confirmar");

  const [r] = await db()
    .select({ fotoUrl: reportes.fotoUrl, descripcion: reportes.descripcion })
    .from(reportes)
    .where(eq(reportes.id, id));
  if (!r) redirect("/panel");

  await db().delete(votos).where(eq(votos.reporteId, id));
  await db().delete(avisosContenido).where(eq(avisosContenido.reporteId, id));
  await db().delete(reportes).where(eq(reportes.id, id));
  await registrar(yo.id, id, "borrar", r.descripcion.slice(0, 120));
  try {
    await borrarFoto(r.fotoUrl);
  } catch (e) {
    // El reporte ya no existe; una foto suelta no es grave, pero lo dejamos en el registro del servidor.
    console.error("No se pudo borrar la foto", e);
  }
  redirect("/panel?aviso=borrado");
}

// ─── Cuentas ────────────────────────────────────────────────────────────────

export async function cambiarMiContrasena(f: FormData) {
  const yo = await requerirModerador();
  const actual = String(f.get("actual") ?? "");
  const nueva = String(f.get("nueva") ?? "");
  const repetida = String(f.get("repetida") ?? "");

  const [m] = await db().select({ contrasena: moderadores.contrasena }).from(moderadores).where(eq(moderadores.id, yo.id));
  if (!m || !(await contrasenaCorrecta(actual, m.contrasena))) redirect("/panel/cuenta?error=actual");
  if (nueva !== repetida) redirect("/panel/cuenta?error=distintas");
  if (problemaContrasena(nueva)) redirect("/panel/cuenta?error=debil");

  await db().update(moderadores).set({ contrasena: await cifrarContrasena(nueva) }).where(eq(moderadores.id, yo.id));
  // Cierra las demás sesiones abiertas de esta cuenta y abre una nueva.
  await db().delete(sesiones).where(eq(sesiones.moderadorId, yo.id));
  await iniciarSesion(yo.id);
  redirect("/panel/cuenta?aviso=cambiada");
}

export async function crearModerador(f: FormData) {
  await requerirModerador("admin");
  const usuario = texto(f, "usuario").toLowerCase();
  const nombre = texto(f, "nombre").slice(0, 80);
  const contrasena = String(f.get("contrasena") ?? "");
  const rol = texto(f, "rol") === "admin" ? "admin" : "moderador";

  if (!FORMATO_USUARIO.test(usuario)) redirect("/panel/moderadores?error=usuario");
  if (!nombre) redirect("/panel/moderadores?error=nombre");
  if (problemaContrasena(contrasena)) redirect("/panel/moderadores?error=debil");

  const creado = await db()
    .insert(moderadores)
    .values({ usuario, nombre, rol, contrasena: await cifrarContrasena(contrasena) })
    .onConflictDoNothing()
    .returning({ id: moderadores.id });
  if (!creado.length) redirect("/panel/moderadores?error=existe");
  redirect("/panel/moderadores?aviso=creado");
}

/** Activa o desactiva una cuenta. Al desactivarla se cierran sus sesiones. */
export async function alternarModerador(f: FormData) {
  const yo = await requerirModerador("admin");
  const id = Number(texto(f, "id"));
  if (!Number.isInteger(id) || id === yo.id) redirect("/panel/moderadores?error=propia");
  await db()
    .update(moderadores)
    .set({ activo: sql`NOT ${moderadores.activo}` })
    .where(eq(moderadores.id, id));
  await db().delete(sesiones).where(eq(sesiones.moderadorId, id));
  redirect("/panel/moderadores?aviso=actualizado");
}

/** El admin le pone una contraseña nueva a otra cuenta (por si la olvidó). Cierra sus sesiones. */
export async function restablecerContrasena(f: FormData) {
  await requerirModerador("admin");
  const id = Number(texto(f, "id"));
  const contrasena = String(f.get("contrasena") ?? "");
  if (!Number.isInteger(id)) redirect("/panel/moderadores");
  if (problemaContrasena(contrasena)) redirect("/panel/moderadores?error=debil");
  await db().update(moderadores).set({ contrasena: await cifrarContrasena(contrasena) }).where(eq(moderadores.id, id));
  await db().delete(sesiones).where(eq(sesiones.moderadorId, id));
  redirect("/panel/moderadores?aviso=restablecida");
}
