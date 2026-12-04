import { useEffect, useState } from "react";
import { Text, type TextProps } from "react-native";

/** Número que sube de 0 al valor con una animación corta. */
export function Contador({ valor, duracion = 900, ...props }: TextProps & { valor: number; duracion?: number }) {
  const [mostrado, setMostrado] = useState(0);
  useEffect(() => {
    let cuadro = 0;
    const inicio = Date.now();
    const paso = () => {
      const t = Math.min(1, (Date.now() - inicio) / duracion);
      const suave = 1 - Math.pow(1 - t, 3);
      setMostrado(Math.round(valor * suave));
      if (t < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [valor, duracion]);
  return <Text {...props}>{mostrado.toLocaleString("es-MX")}</Text>;
}
