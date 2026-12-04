import { NOMBRE_APP } from "@/lib/legal";

export default function Inicio() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "48px 16px" }}>
      <h1>{NOMBRE_APP}</h1>
      <p>API de reportes ciudadanos de Ciudad del Carmen, Campeche.</p>
      <p>
        <a href="/privacidad">Aviso de privacidad</a> · <a href="/terminos">Reglas de uso</a>
      </p>
    </main>
  );
}
