import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { bitacora, moderadores } from "@/db/schema";
import { fechaHora, NOMBRE_ACCION, NOMBRE_ESTADO } from "@/lib/panel/formato";
import { requerirModerador } from "@/lib/panel/sesion";

export default async function Bitacora() {
  await requerirModerador();
  const filas = await db()
    .select({
      id: bitacora.id,
      accion: bitacora.accion,
      detalle: bitacora.detalle,
      reporteId: bitacora.reporteId,
      creadoEn: bitacora.creadoEn,
      quien: moderadores.nombre,
    })
    .from(bitacora)
    .leftJoin(moderadores, eq(bitacora.moderadorId, moderadores.id))
    .orderBy(desc(bitacora.creadoEn))
    .limit(200);

  return (
    <>
      <h1 className="titulo">Bitácora</h1>
      <p style={{ marginTop: -8, color: "var(--suave)", fontSize: 14 }}>Las últimas 200 acciones del equipo y del sistema.</p>
      <div className="tarjeta" style={{ overflowX: "auto" }}>
        {filas.length === 0 ? (
          <p className="vacio">Todavía no hay acciones.</p>
        ) : (
          <table className="tabla">
            <thead>
              <tr>
                <th>Cuándo</th>
                <th>Quién</th>
                <th>Qué</th>
                <th>Reporte</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{fechaHora(f.creadoEn)}</td>
                  <td>{f.quien ?? "Sistema"}</td>
                  <td>
                    {NOMBRE_ACCION[f.accion] ?? f.accion}
                    {f.detalle ? `: ${f.accion === "estado" ? (NOMBRE_ESTADO[f.detalle as keyof typeof NOMBRE_ESTADO] ?? f.detalle) : f.detalle}` : ""}
                  </td>
                  <td>
                    {f.reporteId && f.accion !== "borrar" ? <Link href={`/panel/reportes/${f.reporteId}`}>Ver</Link> : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
