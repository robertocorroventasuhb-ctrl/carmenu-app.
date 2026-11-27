CREATE TABLE "votos" (
	"id" serial PRIMARY KEY NOT NULL,
	"reporte_id" uuid NOT NULL,
	"huella_dispositivo" text NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "votos_reporte_dispositivo_unico" UNIQUE("reporte_id","huella_dispositivo")
);
--> statement-breakpoint
ALTER TABLE "votos" ADD CONSTRAINT "votos_reporte_id_reportes_id_fk" FOREIGN KEY ("reporte_id") REFERENCES "public"."reportes"("id") ON DELETE no action ON UPDATE no action;