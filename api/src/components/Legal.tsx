import type { ReactNode } from "react";
import { revisadoPorAbogado } from "@/lib/legal";

/** Marca un dato que falta llenar, para que se vea a simple vista. */
export function Pendiente({ children }: { children: ReactNode }) {
  return (
    <mark style={{ background: "#FFF3BF", padding: "0 4px", borderRadius: 4, fontWeight: 600 }}>
      [PENDIENTE: {children}]
    </mark>
  );
}

export function Valor({ valor, falta }: { valor: string | null; falta: string }) {
  return valor ? <>{valor}</> : <Pendiente>{falta}</Pendiente>;
}

export function PaginaLegal({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: "40px 16px 64px" }}>
      {revisadoPorAbogado ? null : (
        <p
          style={{
            background: "#FFF4E6",
            border: "1px solid #FFD8A8",
            color: "#9C4A00",
            padding: "10px 14px",
            borderRadius: 10,
            fontSize: 14,
          }}
        >
          Borrador. Este texto todavía no lo revisa un abogado y puede cambiar.
        </p>
      )}
      <h1 style={{ lineHeight: 1.25 }}>{titulo}</h1>
      {children}
      <p style={{ marginTop: 40, fontSize: 14 }}>
        <a href="/privacidad">Aviso de privacidad</a> · <a href="/terminos">Reglas de uso</a>
      </p>
    </main>
  );
}
