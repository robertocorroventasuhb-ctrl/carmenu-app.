import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type BaseDeDatos = ReturnType<typeof drizzle<typeof schema>>;
let instancia: BaseDeDatos | null = null;

/** true si la base es un Postgres en esta computadora (para desarrollo y pruebas sin Neon). */
function esLocal(url: string) {
  return /@(localhost|127\.0\.0\.1)(:\d+)?\//.test(url);
}

function crear(): BaseDeDatos {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta la variable de entorno DATABASE_URL");
  if (esLocal(url)) {
    // Mismas consultas; solo cambia cómo se conecta. Neon sigue siendo la base de producción.
    return drizzlePg(new Pool({ connectionString: url }), { schema }) as unknown as BaseDeDatos;
  }
  return drizzle(neon(url), { schema });
}

/** Conexión perezosa: solo se crea cuando una ruta la necesita. */
export function db() {
  if (!instancia) instancia = crear();
  return instancia;
}
