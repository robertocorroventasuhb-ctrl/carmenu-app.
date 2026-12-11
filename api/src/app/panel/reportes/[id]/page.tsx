import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { avisosContenido, bitacora, categorias, ESTADOS, moderadores, reportes } from "@/db/schema";
import { avisosPendientes, totalVotos } from "@/lib/panel/consultas";
import {
  CLASE_ESTADO,
  CLASE_VISIBILIDAD,
  fechaHora,
  folio,
  NOMBRE_ACCION,
  NOMBRE_ESTADO,
  NOMBRE_VISIBILIDAD,
  textoSobre,
} from "@/lib/panel/formato";
import { requerirModerador } from "@/lib/panel/sesion";
import { esquemaUuid } from "@/lib/validacion";
import { borrar, cambiarEstado, marcarRevisado, ocultar, publicar } from "../../acciones";

const AVISOS: Record<string, [string, string]> = {
  ocultado: ["ok", "El reporte quedó oculto. Ya no aparece en la app."],
  publicado: ["ok", "El reporte volvió a ser público."],
  revisado: ["ok", "Listo: los avisos quedaron como revisados."],
  estado: ["ok", "Estado actualizado."],
  confirmar: ["error", "Para borrar, marca la casilla de confirmación."],
  error: ["error", "Algo salió mal. Intenta de nuevo."],
};

export default async function DetallePanel({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aviso?: string }>;
}) {
  await requerirModerador();
  const { id } = await params;
  const { aviso } = await searchParams;
  if (!esquemaUuid.safeParse(id).success) notFound();

  const [r] = await db()
    .select({
      id: reportes.id,
      folio: reportes.folio,
      descripcion: reportes.descripcion,
      fotoUrl: reportes.fotoUrl,
      estado: reportes.estado,
      visibilidad: reportes.visibilidad,
      creadoEn: reportes.creadoEn,
      revisadoEn: reportes.revisadoEn,
      latitud: reportes.latitud,
      longitud: reportes.longitud,
      direccion: reportes.direccionAproximada,
      categoria: categorias.nombre,
      color: categorias.color,
      pendientes: avisosPendientes,
      votos: totalVotos,
    })
    .from(reportes)
    .innerJoin(categorias, eq(reportes.categoriaId, categorias.id))
    .where(eq(reportes.id, id));
  if (!r) notFound();

  const [avisos, historial] = await Promise.all([
    db()
      .select({ id: avisosContenido.id, motivo: avisosContenido.motivo, creadoEn: avisosContenido.creadoEn })
      .from(avisosContenido)
      .where(eq(avisosContenido.reporteId, id))
      .orderBy(desc(avisosContenido.creadoEn))
      .limit(100),
    db()
      .select({
        accion: bitacora.accion,
        detalle: bitacora.detalle,
        creadoEn: bitacora.creadoEn,
        quien: moderadores.nombre,
      })
      .from(bitacora)
      .leftJoin(moderadores, eq(bitacora.moderadorId, moderadores.id))
      .where(eq(bitacora.reporteId, id))
      .orderBy(desc(bitacora.creadoEn))
      .limit(50),
  ]);

  const mapa = `https://www.google.com/maps?q=${r.latitud},${r.longitud}`;
  const mensaje = aviso ? AVISOS[aviso] : undefined;

  return (
    <>
      <p style={{ margin: "0 0 8px" }}>
        <Link href="/panel">← Volver a reportes</Link>
      </p>
      {mensaje ? <div className={`mensaje ${mensaje[0]}`}>{mensaje[1]}</div> : null}

      <div className="detalle">
        <div>
          <div className="tarjeta">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="foto" src={r.fotoUrl} alt="Foto del reporte" />
          </div>
          <div className="tarjeta">
            <h2 className="sub">Avisos de contenido inapropiado ({avisos.length})</h2>
            {avisos.length === 0 ? (
              <p className="vacio" style={{ padding: 8 }}>Nadie ha avisado sobre este reporte.</p>
            ) : (
              avisos.map((a) => {
                const viejo = r.revisadoEn && a.creadoEn <= r.revisadoEn;
                return (
                  <div key={a.id} className={`aviso-item ${viejo ? "viejo" : ""}`}>
                    <div>{a.motivo}</div>
                    <div className="cuando">
                      {fechaHora(a.creadoEn)}
                      {viejo ? " · ya revisado" : ""}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div>
          <div className="tarjeta">
            <div className="etiquetas" style={{ marginBottom: 10 }}>
              <span className="etq" style={{ background: r.color, color: textoSobre(r.color) }}>
                {r.categoria}
              </span>
              <span className={`etq ${CLASE_ESTADO[r.estado]}`}>{NOMBRE_ESTADO[r.estado]}</span>
              <span className={`etq ${CLASE_VISIBILIDAD[r.visibilidad]}`}>{NOMBRE_VISIBILIDAD[r.visibilidad]}</span>
              {r.pendientes > 0 ? <span className="etq peligro">{r.pendientes} avisos sin revisar</span> : null}
            </div>
            <p style={{ fontSize: 16, margin: "0 0 14px", whiteSpace: "pre-wrap" }}>{r.descripcion}</p>
            <dl className="datos">
              <dt>Folio</dt>
              <dd>
                <strong>{folio(r.folio)}</strong>
              </dd>
              <dt>Enviado</dt>
              <dd>{fechaHora(r.creadoEn)}</dd>
              <dt>Votos</dt>
              <dd>{r.votos}</dd>
              <dt>Dirección</dt>
              <dd>{r.direccion ?? "Sin dirección"}</dd>
              <dt>Punto exacto</dt>
              <dd>
                <a href={mapa} target="_blank" rel="noopener noreferrer">
                  {r.latitud}, {r.longitud}
                </a>
                <br />
                <small style={{ color: "var(--suave)" }}>En la app se muestra redondeado a unos 28 m.</small>
              </dd>
              <dt>Revisado</dt>
              <dd>{r.revisadoEn ? fechaHora(r.revisadoEn) : "Nunca"}</dd>
            </dl>
          </div>

          <div className="tarjeta acciones">
            <h2 className="sub">Moderar</h2>
            {r.visibilidad === "publico" ? (
              <form action={ocultar}>
                <input type="hidden" name="id" value={r.id} />
                <input className="entrada" name="motivo" placeholder="Motivo (opcional)" maxLength={300} style={{ flex: 1 }} />
                <button className="boton peligro" type="submit">
                  Ocultar
                </button>
              </form>
            ) : (
              <form action={publicar}>
                <input type="hidden" name="id" value={r.id} />
                <button className="boton" type="submit">
                  Volver a publicar
                </button>
                <small style={{ color: "var(--suave)" }}>Los avisos actuales quedan como revisados.</small>
              </form>
            )}
            {r.visibilidad === "publico" && r.pendientes > 0 ? (
              <form action={marcarRevisado}>
                <input type="hidden" name="id" value={r.id} />
                <button className="boton secundario" type="submit">
                  Está bien, marcar avisos como revisados
                </button>
              </form>
            ) : null}

            <form action={cambiarEstado}>
              <input type="hidden" name="id" value={r.id} />
              <select className="entrada" name="estado" defaultValue={r.estado}>
                {ESTADOS.map((e) => (
                  <option key={e} value={e}>
                    {NOMBRE_ESTADO[e]}
                  </option>
                ))}
              </select>
              <button className="boton secundario" type="submit">
                Cambiar estado
              </button>
            </form>

            <details className="zona-peligro">
              <summary>Borrar para siempre</summary>
              <form action={borrar} style={{ marginTop: 10 }}>
                <input type="hidden" name="id" value={r.id} />
                <label className="confirmar">
                  <input type="checkbox" name="confirmar" value="si" required /> Sí, borrar el reporte, sus votos y su foto. No se puede deshacer.
                </label>
                <button className="boton peligro" type="submit">
                  Borrar
                </button>
              </form>
            </details>
          </div>

          <div className="tarjeta">
            <h2 className="sub">Historial</h2>
            {historial.length === 0 ? (
              <p style={{ color: "var(--suave)", fontSize: 14, margin: 0 }}>Sin cambios todavía.</p>
            ) : (
              historial.map((h, i) => (
                <div key={i} className="aviso-item">
                  <div>
                    <strong>{h.quien ?? "Sistema"}</strong>: {NOMBRE_ACCION[h.accion] ?? h.accion}
                    {h.accion === "estado" && h.detalle ? ` a “${NOMBRE_ESTADO[h.detalle as keyof typeof NOMBRE_ESTADO] ?? h.detalle}”` : ""}
                    {h.accion !== "estado" && h.detalle ? ` (${h.detalle})` : ""}
                  </div>
                  <div className="cuando">{fechaHora(h.creadoEn)}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
