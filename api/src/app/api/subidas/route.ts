import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { huellaDe, MENSAJE_LIMITE, superoLimiteDiario } from "@/lib/huella";
import { urlDeSubida } from "@/lib/r2";
import { EXTENSION_FOTO } from "@/lib/reglas";
import { error, errorInterno, errorValidacion } from "@/lib/respuestas";
import { esquemaSubida } from "@/lib/validacion";

/**
 * Genera una URL firmada para subir UNA foto directo a R2.
 * La firma fija el tipo y el tamaño, así que R2 rechaza otro formato o un archivo distinto.
 */
export async function POST(req: Request) {
  try {
    const huella = huellaDe(req);
    if (!huella) return error(400, "Falta el identificador de la app.", "sin_dispositivo");
    if (await superoLimiteDiario(huella)) return error(429, MENSAJE_LIMITE, "limite_diario");

    const cuerpo = await req.json().catch(() => null);
    const datos = esquemaSubida.safeParse(cuerpo);
    if (!datos.success) return errorValidacion(datos.error);

    const clave = `reportes/${randomUUID()}.${EXTENSION_FOTO[datos.data.tipo]}`;
    const url = await urlDeSubida(clave, datos.data.tipo, datos.data.bytes);
    return NextResponse.json({ url, clave });
  } catch (e) {
    return errorInterno(e);
  }
}
