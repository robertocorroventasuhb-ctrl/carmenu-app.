export type Estado = "recibido" | "en_proceso" | "resuelto";

export type Categoria = { id: number; nombre: string; color: string };

export type Reporte = {
  id: string;
  folio: number;
  descripcion: string;
  latitud: number;
  longitud: number;
  direccionAproximada: string | null;
  fotoUrl: string;
  estado: Estado;
  creadoEn: string;
  votos: number;
  /** Solo viene en el detalle: si este teléfono ya votó. */
  yaVoto?: boolean;
  categoria: Categoria;
};

export type Estadisticas = { total: number; enProceso: number; resueltos: number };
