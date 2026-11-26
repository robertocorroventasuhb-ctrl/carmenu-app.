import { z } from "zod";

// Mensajes de error de Zod en español para los casos sin mensaje propio.
z.config(z.locales.es());
import { ESTADOS } from "@/db/schema";
import {
  LIMITES_CARMEN as L,
  MAX_BYTES_FOTO,
  MAX_DESCRIPCION,
  MAX_MOTIVO,
  TIPOS_FOTO,
} from "./reglas";
import { FORMATO_CLAVE } from "./r2";

/** Quita caracteres de control y espacios sobrantes. */
const textoLimpio = z
  .string()
  .transform((s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim());

export const esquemaSubida = z.object({
  tipo: z.enum(TIPOS_FOTO, { message: "Solo se aceptan fotos JPEG, PNG o WebP." }),
  bytes: z
    .number({ message: "Falta el tamaño de la foto." })
    .int()
    .positive("La foto está vacía.")
    .max(MAX_BYTES_FOTO, "La foto pesa más de 5 MB."),
});

export const esquemaReporte = z.object({
  categoriaId: z.number({ message: "Elige una categoría." }).int().positive("Elige una categoría."),
  descripcion: textoLimpio.pipe(
    z
      .string()
      .min(1, "Escribe una descripción corta.")
      .max(MAX_DESCRIPCION, `La descripción admite máximo ${MAX_DESCRIPCION} caracteres.`),
  ),
  latitud: z
    .number({ message: "Falta la ubicación." })
    .min(L.latMin, "La ubicación debe estar dentro de Ciudad del Carmen.")
    .max(L.latMax, "La ubicación debe estar dentro de Ciudad del Carmen."),
  longitud: z
    .number({ message: "Falta la ubicación." })
    .min(L.lngMin, "La ubicación debe estar dentro de Ciudad del Carmen.")
    .max(L.lngMax, "La ubicación debe estar dentro de Ciudad del Carmen."),
  direccionAproximada: textoLimpio.pipe(z.string().max(300)).optional().nullable(),
  fotoClave: z.string().regex(FORMATO_CLAVE, "La foto no es válida."),
});

export const esquemaAviso = z.object({
  motivo: textoLimpio.pipe(
    z
      .string()
      .min(1, "Cuéntanos brevemente por qué es inapropiado.")
      .max(MAX_MOTIVO, `El motivo admite máximo ${MAX_MOTIVO} caracteres.`),
  ),
});

export const esquemaLista = z.object({
  categoria: z.coerce.number().int().positive().optional(),
  estado: z.enum(ESTADOS).optional(),
  limite: z.coerce.number().int().min(1).max(50).default(20),
  // Cursor opaco: "<ISO fecha>_<uuid>" del último elemento recibido.
  cursor: z
    .string()
    .regex(/^[0-9T:.\-+Z]+_[0-9a-f-]{36}$/)
    .optional(),
});

export const esquemaUuid = z.uuid();
