/** Datos del responsable para el aviso de privacidad. Se llenan con variables de entorno. */
export const responsable = {
  nombre: process.env.RESPONSABLE_NOMBRE?.trim() || null,
  domicilio: process.env.RESPONSABLE_DOMICILIO?.trim() || null,
  correo: process.env.CONTACTO_CORREO?.trim() || null,
};

// Mientras no sea "si", las páginas legales muestran el aviso de borrador.
export const revisadoPorAbogado = process.env.AVISO_REVISADO === "si";

// Cambia esta fecha y la versión de las reglas en la app cuando el texto cambie de fondo.
export const FECHA_AVISO = "4 de diciembre de 2026";

// Nombre visible de la app en las páginas web. Si cambias el nombre, cámbialo aquí y en app/app.config.ts.
export const NOMBRE_APP = "CarmenU";
