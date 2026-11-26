CREATE TABLE "avisos_contenido" (
	"id" serial PRIMARY KEY NOT NULL,
	"reporte_id" uuid NOT NULL,
	"motivo" varchar(500) NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "categorias" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"color" text NOT NULL,
	"activa" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reportes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"categoria_id" integer NOT NULL,
	"descripcion" varchar(280) NOT NULL,
	"latitud" numeric(9, 6) NOT NULL,
	"longitud" numeric(9, 6) NOT NULL,
	"direccion_aproximada" text,
	"foto_url" text NOT NULL,
	"estado" text DEFAULT 'recibido' NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"huella_dispositivo" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "avisos_contenido" ADD CONSTRAINT "avisos_contenido_reporte_id_reportes_id_fk" FOREIGN KEY ("reporte_id") REFERENCES "public"."reportes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reportes" ADD CONSTRAINT "reportes_categoria_id_categorias_id_fk" FOREIGN KEY ("categoria_id") REFERENCES "public"."categorias"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "avisos_contenido_reporte_id_idx" ON "avisos_contenido" USING btree ("reporte_id");--> statement-breakpoint
CREATE INDEX "reportes_creado_en_idx" ON "reportes" USING btree ("creado_en");--> statement-breakpoint
CREATE INDEX "reportes_estado_idx" ON "reportes" USING btree ("estado");--> statement-breakpoint
CREATE INDEX "reportes_categoria_id_idx" ON "reportes" USING btree ("categoria_id");