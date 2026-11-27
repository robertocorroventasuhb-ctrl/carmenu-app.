import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de privacidad · CarmenU",
};

const contacto = process.env.CONTACTO_CORREO;

export default function Privacidad() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "48px 16px" }}>
      <h1>Política de privacidad de CarmenU</h1>
      <p>Última actualización: 26 de noviembre de 2026.</p>

      <p>
        CarmenU es una app para que cualquier persona reporte problemas de obra pública en Ciudad del
        Carmen, Campeche, como baches, postes caídos, fugas de agua y alumbrado descompuesto. Esta
        página explica qué información guardamos y para qué.
      </p>

      <h2>No pedimos datos personales</h2>
      <p>
        No necesitas crear una cuenta. No te pedimos nombre, teléfono, correo electrónico ni ningún
        otro dato que te identifique.
      </p>

      <h2>Qué guardamos de cada reporte</h2>
      <ul>
        <li>La foto que tomas o eliges. Antes de subirla, la app la reduce de tamaño y le quita los metadatos (EXIF), como el modelo del teléfono o las coordenadas guardadas dentro de la imagen.</li>
        <li>La categoría del problema y la descripción corta que escribes.</li>
        <li>La ubicación del problema en el mapa (latitud y longitud) y una dirección aproximada calculada a partir de ese punto.</li>
        <li>La fecha y hora del reporte y su estado (recibido, en proceso o resuelto).</li>
      </ul>
      <p>
        Todo lo anterior es <strong>público</strong>: cualquier persona que use la app puede verlo en el
        mapa y en la lista. Por eso te pedimos no incluir rostros, placas de vehículos ni datos
        personales en las fotos o descripciones.
      </p>

      <h2>Límite diario y huella anónima</h2>
      <p>
        Para evitar abusos, cada teléfono puede enviar hasta 5 reportes por día. La primera vez que abres
        la app se genera un identificador aleatorio que se guarda solo en tu teléfono. Con ese
        identificador y la dirección IP de la conexión calculamos un código irreversible (hash) que se
        guarda junto al reporte. No guardamos el identificador ni la IP originales, no se muestran a
        nadie y solo se usan para el límite diario.
      </p>

      <h2>Votos</h2>
      <p>
        Puedes votar una vez por cada reporte para subir su prioridad. Para evitar votos repetidos guardamos,
        junto al voto, el mismo código irreversible del identificador de tu teléfono. El número total de
        votos de cada reporte es público; quién votó no se muestra a nadie.
      </p>

      <h2>Permisos del teléfono</h2>
      <ul>
        <li><strong>Cámara y fotos:</strong> solo para tomar o elegir la foto del problema.</li>
        <li><strong>Ubicación:</strong> solo mientras llenas un reporte, para marcar dónde está el problema. Si no das el permiso, puedes colocar el punto a mano en el mapa.</li>
      </ul>

      <h2>Contenido inapropiado</h2>
      <p>
        Cualquier persona puede marcar un reporte como inapropiado desde la app. Guardamos el aviso
        (qué reporte, el motivo y la fecha) y lo revisamos a mano. Podemos ocultar o eliminar reportes
        que no cumplan con el propósito de la app.
      </p>

      <h2>Con quién compartimos la información</h2>
      <p>
        Los reportes están pensados para que el gobierno municipal de Carmen conozca los problemas de la
        ciudad. No vendemos información. Usamos proveedores de servicios para operar la app: Vercel
        (servidor), Neon (base de datos) y Cloudflare R2 (almacenamiento de fotos).
      </p>

      <h2>Contacto</h2>
      <p>
        {contacto ? (
          <>
            Si tienes dudas o quieres pedir que retiremos un reporte, escríbenos a{" "}
            <a href={`mailto:${contacto}`}>{contacto}</a>.
          </>
        ) : (
          <>Si tienes dudas o quieres pedir que retiremos un reporte, usa el botón “Reportar contenido inapropiado” dentro de la app.</>
        )}
      </p>
    </main>
  );
}
