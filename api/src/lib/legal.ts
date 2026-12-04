/**
 * Datos del responsable para el aviso de privacidad (la LFPDPPP pide publicarlos).
 * Las variables de entorno, si existen, tienen prioridad sobre estos valores.
 */
export const responsable = {
  nombre: process.env.RESPONSABLE_NOMBRE?.trim() || "José Roberto Corro Mateo",
  domicilio:
    process.env.RESPONSABLE_DOMICILIO?.trim() ||
    "Av. Periférica Norte 232, Col. San Agustín del Palmar, Ciudad del Carmen, Campeche",
  correo: process.env.CONTACTO_CORREO?.trim() || "ccorromateo@gmail.com",
};

// Mientras no sea "si", las páginas legales muestran el aviso de borrador.
export const revisadoPorAbogado = process.env.AVISO_REVISADO === "si";

// Cambia esta fecha y la versión de las reglas en la app cuando el texto cambie de fondo.
export const FECHA_AVISO = "4 de diciembre de 2026";

// Nombre visible de la app en las páginas web. Si cambias el nombre, cámbialo aquí y en app/app.config.ts.
export const NOMBRE_APP = "Vista Carmelita";
