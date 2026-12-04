import Link from "next/link";
import { ESTADOS, type Estado } from "@/db/schema";
import { cuantosPorRevisar, listaPanel, VISTAS, type Vista } from "@/lib/panel/consultas";
import {
  CLASE_ESTADO,
  CLASE_VISIBILIDAD,
  fechaHora,
  folio,
  NOMBRE_ESTADO,
  NOMBRE_VISIBILIDAD,
  textoSobre,
} from "@/lib/panel/formato";
import { requerirModerador } from "@/lib/panel/sesion";

const NOMBRE_VISTA: Record<Vista, string> = { revisar: "Por revisar", todos: "Todos", ocultos: "Ocultos" };

type Params = { vista?: string; estado?: string; pagina?: string; aviso?: string; folio?: string };

export default async function Panel({ searchParams }: { searchParams: Promise<Params> }) {
  await requerirModerador();
  const p = await searchParams;
  const vista: Vista = (VISTAS as readonly string[]).includes(p.vista ?? "") ? (p.vista as Vista) : "revisar";
  const estado = (ESTADOS as readonly string[]).includes(p.estado ?? "") ? (p.estado as Estado) : undefined;
  const pagina = Math.max(1, Math.min(1000, Number.parseInt(p.pagina ?? "1", 10) || 1));

  const numFolio = Number.parseInt((p.folio ?? "").replace(/\D/g, ""), 10) || undefined;
  const [{ filas, hayMas }, pendientes] = await Promise.all([
    listaPanel(vista, estado, pagina, numFolio),
    cuantosPorRevisar(),
  ]);

  const enlace = (cambios: Partial<Record<"vista" | "estado" | "pagina", string | undefined>>) => {
    const q = new URLSearchParams();
    const v = { vista, estado, pagina: undefined as string | undefined, ...cambios };
    if (v.vista) q.set("vista", v.vista);
    if (v.estado) q.set("estado", v.estado);
    if (v.pagina && v.pagina !== "1") q.set("pagina", v.pagina);
    return `/panel?${q}`;
  };

  return (
    <>
      <h1 className="titulo">Reportes</h1>
      {p.aviso === "borrado" ? <div className="mensaje ok">El reporte se borró.</div> : null}

      <form className="buscar" action="/panel">
        <input className="entrada" name="folio" inputMode="numeric" placeholder="Buscar por folio, ej. 123" defaultValue={p.folio ?? ""} />
        <button className="boton secundario" type="submit">
          Buscar
        </button>
        {numFolio ? <Link href="/panel">Quitar búsqueda</Link> : null}
      </form>

      <div className="pestanas">
        {VISTAS.map((v) => (
          <Link key={v} href={enlace({ vista: v })} className={`pestana ${v === vista ? "activa" : ""}`}>
            {NOMBRE_VISTA[v]}
            {v === "revisar" && pendientes > 0 ? <span className="num">{pendientes}</span> : null}
          </Link>
        ))}
        <span style={{ flex: 1 }} />
        <Link href={enlace({ estado: undefined })} className={`pestana ${!estado ? "activa" : ""}`}>
          Cualquier estado
        </Link>
        {ESTADOS.map((e) => (
          <Link key={e} href={enlace({ estado: e })} className={`pestana ${e === estado ? "activa" : ""}`}>
            {NOMBRE_ESTADO[e]}
          </Link>
        ))}
      </div>

      {filas.length === 0 ? (
        <div className="tarjeta vacio">
          {numFolio
            ? "No hay ningún reporte con ese folio."
            : vista === "revisar"
              ? "No hay nada por revisar. ¡Todo en orden!"
              : "No hay reportes con estos filtros."}
        </div>
      ) : (
        <div className="lista">
          {filas.map((r) => (
            <Link key={r.id} href={`/panel/reportes/${r.id}`} className="fila">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.fotoUrl} alt="" loading="lazy" />
              <div className="info">
                <div className="etiquetas">
                  <span className="folio">{folio(r.folio)}</span>
                  <span className="etq" style={{ background: r.color, color: textoSobre(r.color) }}>
                    {r.categoria}
                  </span>
                  <span className={`etq ${CLASE_ESTADO[r.estado]}`}>{NOMBRE_ESTADO[r.estado]}</span>
                  {r.visibilidad !== "publico" ? (
                    <span className={`etq ${CLASE_VISIBILIDAD[r.visibilidad]}`}>{NOMBRE_VISIBILIDAD[r.visibilidad]}</span>
                  ) : null}
                  {r.avisosPendientes > 0 ? (
                    <span className="etq peligro">
                      {r.avisosPendientes} {r.avisosPendientes === 1 ? "aviso" : "avisos"}
                    </span>
                  ) : null}
                </div>
                <div className="desc">{r.descripcion}</div>
                <div className="meta">
                  {fechaHora(r.creadoEn)} · {r.votos} {r.votos === 1 ? "voto" : "votos"}
                  {r.direccion ? ` · ${r.direccion}` : ""}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="paginas">
        {pagina > 1 ? <Link href={enlace({ pagina: String(pagina - 1) })}>← Anteriores</Link> : <span />}
        {hayMas ? <Link href={enlace({ pagina: String(pagina + 1) })}>Siguientes →</Link> : <span />}
      </div>
    </>
  );
}
