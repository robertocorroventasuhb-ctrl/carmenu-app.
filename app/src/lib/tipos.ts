export type Estado = "recibido" | "en_proceso" | "resuelto";

export type Categoria = { id: number; nombre: string; color: string };

export type Reporte = {
  id: string;
  descripcion: string;
  latitud: number;
  longitud: number;
  direccionAproximada: string | null;
  fotoUrl: string;
  estado: Estado;
  creadoEn: string;
  categoria: Categoria;
};
