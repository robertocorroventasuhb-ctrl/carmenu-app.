import { useEffect, useState } from "react";
import { obtenerCategorias } from "./api";
import type { Categoria } from "./tipos";

let cache: Categoria[] | null = null;

export function useCategorias() {
  const [categorias, setCategorias] = useState<Categoria[]>(cache ?? []);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cache) return;
    let vivo = true;
    obtenerCategorias()
      .then((c) => {
        cache = c;
        if (vivo) setCategorias(c);
      })
      .catch((e: Error) => vivo && setError(e.message));
    return () => {
      vivo = false;
    };
  }, []);

  return { categorias, error };
}
