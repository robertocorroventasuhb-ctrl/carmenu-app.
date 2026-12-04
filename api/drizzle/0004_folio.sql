ALTER TABLE "reportes" ADD COLUMN "folio" serial NOT NULL;--> statement-breakpoint
-- Los reportes que ya existían reciben folio en orden de llegada.
UPDATE "reportes" r SET "folio" = o.n
FROM (SELECT id, row_number() OVER (ORDER BY creado_en, id) AS n FROM "reportes") o
WHERE r.id = o.id;--> statement-breakpoint
SELECT setval(pg_get_serial_sequence('reportes', 'folio'), GREATEST((SELECT max("folio") FROM "reportes"), 0) + 1, false);--> statement-breakpoint
ALTER TABLE "reportes" ADD CONSTRAINT "reportes_folio_unique" UNIQUE("folio");--> statement-breakpoint
-- Colores de categorías con la paleta nueva (morado, magenta, cian, amarillo, verde).
UPDATE "categorias" SET "color" = '#E0218A' WHERE "nombre" = 'Bache';--> statement-breakpoint
UPDATE "categorias" SET "color" = '#7B2CBF' WHERE "nombre" = 'Poste caído';--> statement-breakpoint
UPDATE "categorias" SET "color" = '#0096C7' WHERE "nombre" = 'Fuga de agua';--> statement-breakpoint
UPDATE "categorias" SET "color" = '#F2A900' WHERE "nombre" = 'Alumbrado descompuesto';--> statement-breakpoint
UPDATE "categorias" SET "color" = '#2BA84A' WHERE "nombre" = 'Otro';
