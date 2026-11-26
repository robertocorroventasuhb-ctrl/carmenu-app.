import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export function error(status: number, mensaje: string, codigo?: string) {
  return NextResponse.json({ error: mensaje, codigo }, { status });
}

export function errorValidacion(e: ZodError) {
  const primero = e.issues[0];
  return error(400, primero?.message ?? "Datos no válidos.", "validacion");
}

export function errorInterno(e: unknown) {
  console.error(e);
  return error(500, "Ocurrió un error en el servidor. Intenta de nuevo más tarde.", "interno");
}
