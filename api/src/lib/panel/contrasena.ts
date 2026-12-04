import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb) as (clave: string, sal: Buffer, largo: number) => Promise<Buffer>;
const LARGO = 64;

export const MIN_CONTRASENA = 12;

/** Devuelve "sal:hash" en hex, con scrypt. */
export async function cifrarContrasena(contrasena: string) {
  const sal = randomBytes(16);
  const hash = await scrypt(contrasena.normalize("NFKC"), sal, LARGO);
  return `${sal.toString("hex")}:${hash.toString("hex")}`;
}

export async function contrasenaCorrecta(contrasena: string, guardada: string) {
  const [salHex, hashHex] = guardada.split(":");
  if (!salHex || !hashHex) return false;
  const esperado = Buffer.from(hashHex, "hex");
  const hash = await scrypt(contrasena.normalize("NFKC"), Buffer.from(salHex, "hex"), esperado.length);
  return timingSafeEqual(hash, esperado);
}

/** Mensaje de error si la contraseña es débil, o null si está bien. */
export function problemaContrasena(contrasena: string): string | null {
  if (contrasena.length < MIN_CONTRASENA) return `La contraseña debe tener al menos ${MIN_CONTRASENA} caracteres.`;
  if (contrasena.length > 200) return "La contraseña es demasiado larga.";
  if (/^(.)\1+$/.test(contrasena)) return "La contraseña no puede ser un solo carácter repetido.";
  return null;
}

/** Un hash cualquiera para comparar cuando el usuario no existe y tardar lo mismo. */
export const HASH_FALSO =
  "00000000000000000000000000000000:" + "0".repeat(LARGO * 2);
