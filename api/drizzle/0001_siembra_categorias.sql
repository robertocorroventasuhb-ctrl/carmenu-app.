-- Categorías iniciales. Para agregar o quitar tipos de problema basta con editar esta tabla
-- (por ejemplo, poner activa = false), sin tocar el código.
INSERT INTO "categorias" ("nombre", "color") VALUES
  ('Bache', '#E03131'),
  ('Poste caído', '#7048E8'),
  ('Fuga de agua', '#1C7ED6'),
  ('Alumbrado descompuesto', '#F59F00'),
  ('Otro', '#2F9E44');
--> statement-breakpoint
ALTER TABLE "reportes" ADD CONSTRAINT "reportes_estado_check" CHECK ("estado" IN ('recibido', 'en_proceso', 'resuelto'));
