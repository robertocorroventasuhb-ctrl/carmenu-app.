/**
 * Crea la primera cuenta de administrador del panel (o cambia su contraseña si ya existe).
 * Uso:  npm run panel:admin -- <usuario> "<Nombre>"
 * La contraseña se pide en la terminal y no queda guardada en el historial.
 */
import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { moderadores } from "../src/db/schema";
import { cifrarContrasena, problemaContrasena } from "../src/lib/panel/contrasena";

async function main() {
  const [usuarioCrudo, nombre] = process.argv.slice(2);
  const usuario = (usuarioCrudo ?? "").toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(usuario) || !nombre) {
    console.error('Uso: npm run panel:admin -- <usuario> "<Nombre>"');
    process.exit(1);
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const contrasena = process.env.PANEL_CONTRASENA ?? (await rl.question("Contraseña (mínimo 12 caracteres): "));
  rl.close();
  const problema = problemaContrasena(contrasena);
  if (problema) {
    console.error(problema);
    process.exit(1);
  }
  const hash = await cifrarContrasena(contrasena);
  const [existe] = await db().select({ id: moderadores.id }).from(moderadores).where(eq(moderadores.usuario, usuario));
  if (existe) {
    await db().update(moderadores).set({ contrasena: hash, rol: "admin", activo: true, nombre }).where(eq(moderadores.id, existe.id));
    console.log(`Listo: ${usuario} ya existía; ahora es administrador con la contraseña nueva.`);
  } else {
    await db().insert(moderadores).values({ usuario, nombre, contrasena: hash, rol: "admin" });
    console.log(`Listo: cuenta de administrador "${usuario}" creada. Entra en /panel.`);
  }
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
