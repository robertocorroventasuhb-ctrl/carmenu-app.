import type { Metadata } from "next";
import { PaginaLegal, Valor } from "@/components/Legal";
import { FECHA_AVISO, NOMBRE_APP, responsable as r } from "@/lib/legal";
import { AVISOS_PARA_OCULTAR, LIMITE_DIARIO_DISPOSITIVO } from "@/lib/reglas";

export const metadata: Metadata = {
  title: `Reglas de uso · ${NOMBRE_APP}`,
};

/** Reglas de uso que la persona acepta al abrir la app por primera vez. BORRADOR para revisión legal. */
export default function Terminos() {
  return (
    <PaginaLegal titulo={`Reglas de uso de ${NOMBRE_APP}`}>
      <p>Última actualización: {FECHA_AVISO}.</p>
      <p>
        {NOMBRE_APP} es un registro ciudadano e independiente de problemas de obra pública en Ciudad del Carmen. Lo opera{" "}
        <Valor valor={r.nombre} falta="nombre completo del responsable" />. No es una app del gobierno municipal y
        reportar aquí no sustituye una denuncia ni un trámite oficial. Al usar la app aceptas estas reglas.
      </p>

      <h2>Qué sí se puede reportar</h2>
      <p>
        Problemas de la vía pública y de servicios: baches, banquetas rotas, postes caídos, alumbrado descompuesto,
        fugas de agua, drenaje tapado, basura acumulada y similares.
      </p>

      <h2>Qué no se permite</h2>
      <ul>
        <li>Fotos donde se reconozca el rostro de una persona o la placa de un vehículo.</li>
        <li>Nombres, teléfonos, direcciones particulares u otros datos personales de cualquier persona.</li>
        <li>Acusaciones contra personas, insultos, amenazas o contenido violento, sexual o discriminatorio.</li>
        <li>Propaganda política o religiosa, publicidad o mensajes que no sean sobre un problema público.</li>
        <li>Reportes falsos, repetidos a propósito o hechos para molestar.</li>
      </ul>

      <h2>Cómo moderamos</h2>
      <ul>
        <li>Los reportes se publican al instante.</li>
        <li>
          Cualquiera puede avisar que un reporte es inapropiado. Si {AVISOS_PARA_OCULTAR} teléfonos distintos avisan, el
          reporte se oculta solo hasta que el equipo lo revise.
        </li>
        <li>El equipo puede ocultar o borrar cualquier reporte que no cumpla estas reglas, sin aviso previo.</li>
        <li>Cada teléfono puede enviar hasta {LIMITE_DIARIO_DISPOSITIVO} reportes por día.</li>
      </ul>

      <h2>Tu responsabilidad</h2>
      <p>
        Eres responsable de lo que publicas. Al enviar una foto confirmas que la tomaste tú o que tienes derecho a
        compartirla, y nos permites mostrarla en la app y compartirla con las autoridades para atender el problema.
        Por tu seguridad, no tomes fotos mientras manejas ni te pongas en riesgo para reportar.
      </p>

      <h2>Sin garantías</h2>
      <p>
        Hacemos lo posible para que la app funcione bien, pero no garantizamos que un problema reportado se atienda,
        ni que la app esté disponible todo el tiempo. El estado de cada reporte (registrado, en proceso, concluido) es
        informativo.
      </p>

      <h2>Cambios</h2>
      <p>
        Podemos actualizar estas reglas. Si el cambio es importante, la app te pedirá aceptarlas de nuevo.
      </p>
    </PaginaLegal>
  );
}
