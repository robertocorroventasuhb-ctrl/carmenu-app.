import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Text } from "react-native";
import { Tocable } from "./Tocable";

type Props = {
  etiqueta: string;
  activo: boolean;
  onPress: () => void;
  color?: string;
  icono?: ComponentProps<typeof Ionicons>["name"];
};

export function Chip({ etiqueta, activo, onPress, color, icono }: Props) {
  const fondo = activo ? (color ?? "#0B7285") : "#FFFFFF";
  return (
    <Tocable
      onPress={onPress}
      escala={0.9}
      accessibilityRole="button"
      accessibilityState={{ selected: activo }}
      className="mr-2 flex-row items-center rounded-full border px-3.5 py-2"
      style={{
        backgroundColor: fondo,
        borderColor: activo ? fondo : "#E5E7EB",
        shadowColor: "#000",
        shadowOpacity: activo ? 0.15 : 0.04,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
        elevation: activo ? 3 : 1,
      }}
    >
      {icono ? <Ionicons name={icono} size={15} color={activo ? "#fff" : (color ?? "#374151")} style={{ marginRight: 6 }} /> : null}
      <Text className={`text-sm ${activo ? "font-bold text-white" : "font-medium text-gray-700"}`}>{etiqueta}</Text>
    </Tocable>
  );
}
