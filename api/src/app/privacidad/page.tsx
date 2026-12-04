import type { Metadata } from "next";
import { PaginaLegal, Pendiente, Valor } from "@/components/Legal";
import { FECHA_AVISO, NOMBRE_APP, responsable as r } from "@/lib/legal";
import { DIAS_CONSERVAR_HUELLAS, LIMITE_DIARIO_DISPOSITIVO } from "@/lib/reglas";

export const metadata: Metadata = {
  title: `Aviso de privacidad · ${NOMBRE_APP}`,
};

function Correo() {
  return r.correo ? <a href={`mailto:${r.correo}`}>{r.correo}</a> : <Pendiente>correo de contacto</Pendiente>;
}

/**
 * Aviso de privacidad integral, pensado para la Ley Federal de Protección de Datos Personales en
 * Posesión de los Particulares (DOF 20/03/2025), con una persona física como responsable.
 * BORRADOR: debe revisarlo un abogado antes de publicarse en las tiendas.
 */
export default function Privacidad() {
  return (
    <PaginaLegal titulo={`Aviso de privacidad integral de ${NOMBRE_APP}`}>
      <p>Última actualización: {FECHA_AVISO}.</p>

      <p>
        {NOMBRE_APP} es una app ciudadana e independiente para reportar problemas de obra pública en Ciudad del
        Carmen, Campeche (baches, postes caídos, fugas de agua, alumbrado descompuesto y similares). No es una
        app del gobierno municipal. Este aviso explica qué datos tratamos, para qué, con quién los compartimos y
        cómo puedes ejercer tus derechos.
      </p>

      <h2>1. Quién es el responsable de tus datos</h2>
      <p>
        El responsable del tratamiento es <Valor valor={r.nombre} falta="nombre completo del responsable" />, persona
        física, con domicilio para oír y recibir notificaciones en{" "}
        <Valor valor={r.domicilio} falta="domicilio completo (calle, número, colonia, C.P., Ciudad del Carmen, Campeche)" />
        . Correo de contacto para todo lo relacionado con tus datos: <Correo />.
      </p>

      <h2>2. Qué datos tratamos</h2>
      <p>
        <strong>No necesitas crear una cuenta</strong> y no te pedimos nombre, teléfono, correo ni ningún otro dato
        que te identifique directamente. Al usar la app tratamos lo siguiente:
      </p>
      <ul>
        <li>
          <strong>Lo que tú publicas en un reporte:</strong> la foto, la categoría, la descripción corta, el punto
          del problema en el mapa, una dirección aproximada calculada a partir de ese punto, y la fecha y hora.
          Antes de subir la foto, la app la reduce y le quita los metadatos (EXIF), como el modelo del teléfono y
          las coordenadas guardadas dentro de la imagen.
        </li>
        <li>
          <strong>Códigos anónimos de tu teléfono y de tu conexión:</strong> la app crea un identificador
          aleatorio que se queda en tu teléfono. Con él y con la dirección IP de tu conexión calculamos códigos
          irreversibles (hash). No guardamos el identificador ni la IP originales. Aun así, la ley puede
          considerar estos códigos como datos personales, por eso los incluimos aquí.
        </li>
        <li>
          <strong>Votos y avisos:</strong> cuando votas por un reporte o avisas que es inapropiado, guardamos ese
          voto o aviso (con el motivo que escribas) junto al código anónimo de tu teléfono, para que no se
          repitan.
        </li>
      </ul>
      <p>
        No buscamos tratar <strong>datos personales sensibles</strong>. Si una foto o descripción muestra por
        accidente el rostro de alguien, una placa de vehículo u otro dato personal, la ocultamos o la borramos
        en cuanto la detectamos o nos avisan.
      </p>

      <h2>3. Para qué los usamos</h2>
      <p>Finalidades necesarias para que la app funcione:</p>
      <ul>
        <li>Publicar tu reporte en el mapa y en la lista para que cualquier persona y las autoridades lo vean.</li>
        <li>Contar los votos de cada reporte para saber cuáles le importan a más gente.</li>
        <li>
          Prevenir abusos: limitar a {LIMITE_DIARIO_DISPOSITIVO} reportes por día por teléfono, evitar votos y
          avisos repetidos, y ocultar automáticamente un reporte cuando varios teléfonos distintos avisan que es
          inapropiado.
        </li>
        <li>Revisar y moderar los reportes, cambiar su estado (registrado, en proceso, concluido) y atender tus solicitudes.</li>
      </ul>
      <p>
        <strong>No usamos tus datos para publicidad, mercadotecnia ni perfiles</strong>, y no los vendemos. Podemos
        publicar estadísticas generales (por ejemplo, cuántos baches se reportaron por colonia) que no identifican
        a nadie.
      </p>

      <h2>4. Qué es público</h2>
      <p>
        La foto, la categoría, la descripción, la dirección aproximada, la fecha, el folio, el estado y el número de votos de
        cada reporte son <strong>públicos</strong>. En el mapa público el punto se muestra redondeado a unos 30
        metros, para no revelar el lugar exacto donde estabas; el punto exacto solo lo ve el equipo de moderación.
        Quién hizo un reporte, quién votó o quién avisó nunca se muestra.
      </p>

      <h2>5. Con quién compartimos datos</h2>
      <ul>
        <li>
          <strong>Proveedores que nos dan el servicio</strong> (encargados): Vercel (servidor), Neon (base de datos) y
          Cloudflare R2 (almacenamiento de fotos). Sus servidores pueden estar fuera de México. Solo procesan los
          datos para operar la app.
        </li>
        <li>
          <strong>Autoridades municipales u otras dependencias</strong>, únicamente con la información que ya es
          pública de los reportes, para que puedan atender los problemas. No les compartimos los códigos anónimos.
        </li>
        <li>
          <strong>Autoridades competentes</strong> que lo requieran conforme a la ley.
        </li>
      </ul>

      <h2>6. Cuánto tiempo guardamos los datos</h2>
      <ul>
        <li>Los reportes se conservan mientras sean útiles para la ciudad o hasta que pidas retirarlos o los quite el equipo de moderación. Al borrar un reporte se borran también su foto, sus votos y sus avisos.</li>
        <li>Los códigos anónimos de teléfono y conexión de reportes y avisos se borran a los {DIAS_CONSERVAR_HUELLAS} días.</li>
        <li>El código anónimo de cada voto se guarda mientras exista el reporte, solo para evitar votos repetidos.</li>
      </ul>

      <h2>7. Tus derechos ARCO y cómo ejercerlos</h2>
      <p>
        Tienes derecho a <strong>Acceder</strong> a tus datos, <strong>Rectificarlos</strong>,{" "}
        <strong>Cancelarlos</strong> y <strong>Oponerte</strong> a su uso, así como a{" "}
        <strong>revocar tu consentimiento</strong> y a limitar su uso. Para hacerlo, escribe a <Correo /> con:
      </p>
      <ul>
        <li>Tu nombre, o el de quien te represente, y un medio para responderte.</li>
        <li>Qué derecho quieres ejercer y sobre qué datos.</li>
        <li>
          Algo que nos ayude a encontrar el reporte, voto o aviso: por ejemplo, el enlace o la foto del reporte, la
          fecha y la colonia. Como no hay cuentas, no siempre podremos saber qué reportes hiciste; en ese caso te lo
          diremos.
        </li>
      </ul>
      <p>
        Te responderemos en un plazo máximo de 20 días y, si procede, haremos el cambio dentro de los 15 días
        siguientes. <Pendiente>confirmar plazos y requisitos de identificación con el abogado</Pendiente>
      </p>
      <p>
        Si un reporte te afecta (por ejemplo, aparece tu casa, tu rostro o tu vehículo), también puedes usar el botón
        “Reportar contenido inapropiado” dentro de la app; lo revisamos lo antes posible.
      </p>

      <h2>8. Cookies</h2>
      <p>
        La app no usa cookies ni rastreadores de publicidad. Este sitio web solo usa una cookie de sesión para que el
        equipo de moderación pueda entrar a su panel.
      </p>

      <h2>9. Permisos del teléfono</h2>
      <ul>
        <li>
          <strong>Cámara y fotos:</strong> solo para tomar o elegir la foto del problema.
        </li>
        <li>
          <strong>Ubicación:</strong> solo mientras llenas un reporte, para marcar dónde está el problema. Si no das
          el permiso, puedes colocar el punto a mano en el mapa.
        </li>
      </ul>

      <h2>10. Cambios a este aviso</h2>
      <p>
        Si cambiamos este aviso, publicaremos la versión nueva en esta misma página con su fecha. Si el cambio es
        importante, la app te pedirá aceptarlo de nuevo antes de seguir usándola.
      </p>

      <h2>11. Si crees que no cumplimos</h2>
      <p>
        Si consideras que tus derechos no fueron atendidos, puedes acudir a la autoridad de protección de datos
        personales que señala la ley (desde 2025, la Secretaría Anticorrupción y Buen Gobierno).
      </p>
    </PaginaLegal>
  );
}
