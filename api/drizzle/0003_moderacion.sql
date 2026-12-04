CREATE TABLE "bitacora" (
	"id" serial PRIMARY KEY NOT NULL,
	"moderador_id" integer,
	"reporte_id" uuid,
	"accion" text NOT NULL,
	"detalle" varchar(300),
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "intentos_acceso" (
	"id" serial PRIMARY KEY NOT NULL,
	"huella_ip" text NOT NULL,
	"usuario" varchar(40) NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moderadores" (
	"id" serial PRIMARY KEY NOT NULL,
	"usuario" varchar(40) NOT NULL,
	"nombre" varchar(80) NOT NULL,
	"contrasena" text NOT NULL,
	"rol" text DEFAULT 'moderador' NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"ultimo_acceso" timestamp with time zone,
	CONSTRAINT "moderadores_usuario_unique" UNIQUE("usuario")
);
--> statement-breakpoint
CREATE TABLE "sesiones" (
	"id" text PRIMARY KEY NOT NULL,
	"moderador_id" integer NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"expira_en" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "avisos_contenido" ADD COLUMN "huella_dispositivo" text;--> statement-breakpoint
ALTER TABLE "avisos_contenido" ADD COLUMN "huella_ip" text;--> statement-breakpoint
ALTER TABLE "reportes" ADD COLUMN "visibilidad" text DEFAULT 'publico' NOT NULL;--> statement-breakpoint
ALTER TABLE "reportes" ADD COLUMN "revisado_en" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "bitacora" ADD CONSTRAINT "bitacora_moderador_id_moderadores_id_fk" FOREIGN KEY ("moderador_id") REFERENCES "public"."moderadores"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sesiones" ADD CONSTRAINT "sesiones_moderador_id_moderadores_id_fk" FOREIGN KEY ("moderador_id") REFERENCES "public"."moderadores"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bitacora_reporte_id_idx" ON "bitacora" USING btree ("reporte_id");--> statement-breakpoint
CREATE INDEX "bitacora_creado_en_idx" ON "bitacora" USING btree ("creado_en");--> statement-breakpoint
CREATE INDEX "intentos_acceso_creado_en_idx" ON "intentos_acceso" USING btree ("creado_en");--> statement-breakpoint
CREATE INDEX "sesiones_moderador_id_idx" ON "sesiones" USING btree ("moderador_id");--> statement-breakpoint
CREATE INDEX "avisos_contenido_creado_en_idx" ON "avisos_contenido" USING btree ("creado_en");--> statement-breakpoint
CREATE INDEX "reportes_visibilidad_idx" ON "reportes" USING btree ("visibilidad");--> statement-breakpoint
ALTER TABLE "avisos_contenido" ADD CONSTRAINT "avisos_reporte_dispositivo_unico" UNIQUE("reporte_id","huella_dispositivo");