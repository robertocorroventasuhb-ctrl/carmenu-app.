import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

let instancia: ReturnType<typeof crear> | null = null;

function crear() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable de entorno DATABASE_URL");
  return drizzle(neon(url), { schema });
}

/** Conexión perezosa: solo se crea cuando una ruta la necesita. */
export function db() {
  if (!instancia) instancia = crear();
  return instancia;
}
