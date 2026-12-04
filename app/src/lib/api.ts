import { API_URL } from "./config";
import { idDispositivo } from "./dispositivo";
import type { Categoria, Estadisticas, Estado, Reporte } from "./tipos";

export class ErrorApi extends Error {
  constructor(
    message: string,
    public status: number,
    public codigo?: string,
  ) {
    super(message);
  }
}

async function pedir<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  if (!API_URL) throw new ErrorApi("Falta configurar EXPO_PUBLIC_API_URL.", 0);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: {
        "Content-Type": "application/json",
        "X-Dispositivo": await idDispositivo(),
        ...opciones.headers,
      },
    });
  } catch {
    throw new ErrorApi("No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.", 0, "red");
  }
  const cuerpo = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ErrorApi(
      cuerpo?.error ?? "Ocurrió un error. Intenta de nuevo más tarde.",
      res.status,
      cuerpo?.codigo,
    );
  }
  return cuerpo as T;
}

export function obtenerCategorias() {
  return pedir<{ categorias: Categoria[] }>("/api/categorias").then((r) => r.categorias);
}

export function obtenerReportesMapa() {
  return pedir<{ reportes: Reporte[] }>("/api/reportes/mapa").then((r) => r.reportes);
}

export type FiltrosLista = { categoria?: number; estado?: Estado; cursor?: string | null };

export function obtenerReportes({ categoria, estado, cursor }: FiltrosLista) {
  const q = new URLSearchParams({ limite: "20" });
  if (categoria) q.set("categoria", String(categoria));
  if (estado) q.set("estado", estado);
  if (cursor) q.set("cursor", cursor);
  return pedir<{ reportes: Reporte[]; siguiente: string | null }>(`/api/reportes?${q}`);
}

export function obtenerReporte(id: string) {
  return pedir<{ reporte: Reporte }>(`/api/reportes/${encodeURIComponent(id)}`).then((r) => r.reporte);
}

export function pedirUrlSubida(tipo: string, bytes: number) {
  return pedir<{ url: string; clave: string }>("/api/subidas", {
    method: "POST",
    body: JSON.stringify({ tipo, bytes }),
  });
}

export type NuevoReporte = {
  categoriaId: number;
  descripcion: string;
  latitud: number;
  longitud: number;
  direccionAproximada?: string | null;
  fotoClave: string;
};

export function crearReporte(datos: NuevoReporte) {
  return pedir<{ id: string; folio: number }>("/api/reportes", { method: "POST", body: JSON.stringify(datos) });
}

export function votar(reporteId: string) {
  return pedir<{ votos: number; yaVoto: boolean }>(`/api/reportes/${encodeURIComponent(reporteId)}/votos`, {
    method: "POST",
  });
}

export function enviarAviso(reporteId: string, motivo: string) {
  return pedir<{ ok: true; yaAvisaste?: boolean }>(`/api/reportes/${encodeURIComponent(reporteId)}/avisos`, {
    method: "POST",
    body: JSON.stringify({ motivo }),
  });
}

export function obtenerEstadisticas() {
  return pedir<Estadisticas>("/api/estadisticas");
}
