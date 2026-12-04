import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, sql } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { intentosAcceso, moderadores, sesiones, type Rol } from "@/db/schema";

const COOKIE = "carmenu_panel";
const HORAS_SESION = 12;
const MINUTOS_VENTANA = 15;
const MAX_FALLOS_IP = 5;
const MAX_FALLOS_USUARIO = 10;

export type Moderador = { id: number; usuario: string; nombre: string; rol: Rol };

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Crea la sesión y pone la cookie (solo HTTP, segura, mismo sitio). */
export async function iniciarSesion(moderadorId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiraEn = new Date(Date.now() + HORAS_SESION * 3600_000);
  await db().insert(sesiones).values({ id: hashToken(token), moderadorId, expiraEn });
  await db().update(moderadores).set({ ultimoAcceso: new Date() }).where(eq(moderadores.id, moderadorId));
  // De paso, limpiamos sesiones vencidas e intentos viejos.
  await db().delete(sesiones).where(sql`${sesiones.expiraEn} < now()`);
  await db().delete(intentosAcceso).where(sql`${intentosAcceso.creadoEn} < now() - interval '1 day'`);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    expires: expiraEn,
  });
}

export async function cerrarSesion() {
  const almacen = await cookies();
  const token = almacen.get(COOKIE)?.value;
  if (token) await db().delete(sesiones).where(eq(sesiones.id, hashToken(token)));
  almacen.delete(COOKIE);
}

/** Moderador con sesión válida y cuenta activa, o null. */
export async function moderadorActual(): Promise<Moderador | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const [fila] = await db()
    .select({ id: moderadores.id, usuario: moderadores.usuario, nombre: moderadores.nombre, rol: moderadores.rol })
    .from(sesiones)
    .innerJoin(moderadores, eq(sesiones.moderadorId, moderadores.id))
    .where(and(eq(sesiones.id, hashToken(token)), gt(sesiones.expiraEn, new Date()), eq(moderadores.activo, true)));
  return fila ?? null;
}

/** Para páginas y acciones del panel: manda a la entrada si no hay sesión. */
export async function requerirModerador(rol?: Rol): Promise<Moderador> {
  const m = await moderadorActual();
  if (!m) redirect("/panel/entrar");
  if (rol === "admin" && m.rol !== "admin") redirect("/panel");
  return m;
}

/** true si hubo demasiados intentos fallidos recientes desde esta red o para este usuario. */
export async function demasiadosIntentos(huellaIp: string, usuario: string) {
  const filas = await db().execute<{ por_ip: number; por_usuario: number }>(sql`
    SELECT
      count(*) FILTER (WHERE huella_ip = ${huellaIp})::int AS por_ip,
      count(*) FILTER (WHERE usuario = ${usuario})::int AS por_usuario
    FROM intentos_acceso
    WHERE creado_en > now() - make_interval(mins => ${MINUTOS_VENTANA})
  `);
  const f = filas.rows[0];
  return !!f && (Number(f.por_ip) >= MAX_FALLOS_IP || Number(f.por_usuario) >= MAX_FALLOS_USUARIO);
}

export async function anotarFallo(huellaIp: string, usuario: string) {
  await db().insert(intentosAcceso).values({ huellaIp, usuario: usuario.slice(0, 40) });
}

/** Petición mínima a partir de los encabezados, para reutilizar hashIp en acciones del servidor. */
export async function peticionActual() {
  const h = await headers();
  return new Request("http://panel.local", { headers: h });
}

export { MINUTOS_VENTANA };
