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

export const reportes = pgTable(
  "reportes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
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
  },
  (t) => [
    index("reportes_creado_en_idx").on(t.creadoEn),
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
  },
  (t) => [index("avisos_contenido_reporte_id_idx").on(t.reporteId)],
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
