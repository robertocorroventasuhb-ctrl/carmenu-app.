import {
  boolean,
  index,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const categorias = pgTable("categorias", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull(),
  color: text("color").notNull(),
  activa: boolean("activa").notNull().default(true),
});

export const ESTADOS = ["recibido", "en_proceso", "resuelto"] as const;
export type Estado = (typeof ESTADOS)[number];

/**
 * Visibilidad pública de un reporte:
 * - publico: aparece en el mapa y la lista.
 * - oculto_auto: se ocultó solo al juntar avisos de varios teléfonos; espera revisión.
 * - oculto: un moderador lo ocultó.
 */
export const VISIBILIDADES = ["publico", "oculto_auto", "oculto"] as const;
export type Visibilidad = (typeof VISIBILIDADES)[number];

export const reportes = pgTable(
  "reportes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Número corto y consecutivo para que la gente pueda dar seguimiento ("folio #000123").
    folio: serial("folio").notNull().unique(),
    categoriaId: integer("categoria_id")
      .notNull()
      .references(() => categorias.id),
    descripcion: varchar("descripcion", { length: 280 }).notNull(),
    latitud: numeric("latitud", { precision: 9, scale: 6, mode: "number" }).notNull(),
    longitud: numeric("longitud", { precision: 9, scale: 6, mode: "number" }).notNull(),
    direccionAproximada: text("direccion_aproximada"),
    fotoUrl: text("foto_url").notNull(),
    estado: text("estado", { enum: ESTADOS }).notNull().default("recibido"),
    creadoEn: timestamp("creado_en", { withTimezone: true }).notNull().defaultNow(),
    // Hashes del identificador anónimo de la app y de la IP. Nunca se devuelve en la API.
    huellaDispositivo: text("huella_dispositivo").notNull(),
    visibilidad: text("visibilidad", { enum: VISIBILIDADES }).notNull().default("publico"),
    // Última vez que un moderador lo revisó. Solo los avisos posteriores cuentan para ocultarlo solo.
    revisadoEn: timestamp("revisado_en", { withTimezone: true }),
  },
  (t) => [
    index("reportes_creado_en_idx").on(t.creadoEn),
    index("reportes_visibilidad_idx").on(t.visibilidad),
    index("reportes_estado_idx").on(t.estado),
    index("reportes_categoria_id_idx").on(t.categoriaId),
  ],
);

export const avisosContenido = pgTable(
  "avisos_contenido",
  {
    id: serial("id").primaryKey(),
    reporteId: uuid("reporte_id")
      .notNull()
      .references(() => reportes.id),
    motivo: varchar("motivo", { length: 500 }).notNull(),
    creadoEn: timestamp("creado_en", { withTimezone: true }).notNull().defaultNow(),
    // Hashes del teléfono y de la red que avisaron. Vacíos en avisos viejos o ya depurados.
    huellaDispositivo: text("huella_dispositivo"),
    huellaIp: text("huella_ip"),
  },
  (t) => [
    index("avisos_contenido_reporte_id_idx").on(t.reporteId),
    index("avisos_contenido_creado_en_idx").on(t.creadoEn),
    // Un aviso por teléfono por reporte (los NULL viejos no chocan entre sí).
    unique("avisos_reporte_dispositivo_unico").on(t.reporteId, t.huellaDispositivo),
  ],
);

/** Un voto por teléfono por reporte, para subir su prioridad. Solo se guarda el hash del dispositivo. */
export const votos = pgTable(
  "votos",
  {
    id: serial("id").primaryKey(),
    reporteId: uuid("reporte_id")
      .notNull()
      .references(() => reportes.id),
    huellaDispositivo: text("huella_dispositivo").notNull(),
    creadoEn: timestamp("creado_en", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique("votos_reporte_dispositivo_unico").on(t.reporteId, t.huellaDispositivo)],
);

/** Personas con acceso al panel de moderación. */
export const ROLES = ["admin", "moderador"] as const;
export type Rol = (typeof ROLES)[number];

export const moderadores = pgTable("moderadores", {
  id: serial("id").primaryKey(),
  usuario: varchar("usuario", { length: 40 }).notNull().unique(),
  nombre: varchar("nombre", { length: 80 }).notNull(),
  // scrypt: "sal:hash" en hex. Nunca se guarda la contraseña.
  contrasena: text("contrasena").notNull(),
  rol: text("rol", { enum: ROLES }).notNull().default("moderador"),
  activo: boolean("activo").notNull().default(true),
  creadoEn: timestamp("creado_en", { withTimezone: true }).notNull().defaultNow(),
  ultimoAcceso: timestamp("ultimo_acceso", { withTimezone: true }),
});

/** Sesiones del panel. Se guarda el hash del token, no el token. */
export const sesiones = pgTable(
  "sesiones",
  {
    id: text("id").primaryKey(),
    moderadorId: integer("moderador_id")
      .notNull()
      .references(() => moderadores.id, { onDelete: "cascade" }),
    creadoEn: timestamp("creado_en", { withTimezone: true }).notNull().defaultNow(),
    expiraEn: timestamp("expira_en", { withTimezone: true }).notNull(),
  },
  (t) => [index("sesiones_moderador_id_idx").on(t.moderadorId)],
);

/** Intentos fallidos de entrar al panel, para frenar a quien adivina contraseñas. */
export const intentosAcceso = pgTable(
  "intentos_acceso",
  {
    id: serial("id").primaryKey(),
    huellaIp: text("huella_ip").notNull(),
    usuario: varchar("usuario", { length: 40 }).notNull(),
    creadoEn: timestamp("creado_en", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("intentos_acceso_creado_en_idx").on(t.creadoEn)],
);

export const ACCIONES = [
  "ocultar",
  "publicar",
  "revisado",
  "estado",
  "borrar",
  "oculto_auto",
] as const;
export type Accion = (typeof ACCIONES)[number];

/** Bitácora: quién hizo qué en el panel (o el sistema, si moderador_id es NULL). */
export const bitacora = pgTable(
  "bitacora",
  {
    id: serial("id").primaryKey(),
    moderadorId: integer("moderador_id").references(() => moderadores.id, { onDelete: "set null" }),
    // Sin llave foránea: el registro se conserva aunque el reporte se borre.
    reporteId: uuid("reporte_id"),
    accion: text("accion", { enum: ACCIONES }).notNull(),
    detalle: varchar("detalle", { length: 300 }),
    creadoEn: timestamp("creado_en", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("bitacora_reporte_id_idx").on(t.reporteId),
    index("bitacora_creado_en_idx").on(t.creadoEn),
  ],
);
