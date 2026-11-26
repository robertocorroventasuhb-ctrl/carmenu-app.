import { ActivityIndicator, Pressable, Text } from "react-native";

type Props = {
  texto: string;
  onPress: () => void;
  variante?: "primario" | "secundario" | "peligro";
  cargando?: boolean;
  deshabilitado?: boolean;
  className?: string;
};

export function Boton({ texto, onPress, variante = "primario", cargando, deshabilitado, className = "" }: Props) {
  const estilos = {
    primario: "bg-marca",
    secundario: "bg-white border border-marca",
    peligro: "bg-white border border-red-300",
  }[variante];
  const texto_ = {
    primario: "text-white",
    secundario: "text-marca",
    peligro: "text-red-700",
  }[variante];
  const inactivo = deshabilitado || cargando;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactivo}
      accessibilityRole="button"
      className={`items-center justify-center rounded-xl px-4 py-3.5 ${estilos} ${inactivo ? "opacity-60" : ""} ${className}`}
    >
      {cargando ? (
        <ActivityIndicator color={variante === "primario" ? "#fff" : "#0B7285"} />
      ) : (
        <Text className={`text-base font-semibold ${texto_}`}>{texto}</Text>
      )}
    </Pressable>
  );
}
