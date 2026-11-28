import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import type { ComponentProps } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Tocable } from "./Tocable";

type Props = {
  texto: string;
  onPress: () => void;
  variante?: "primario" | "secundario" | "peligro";
  icono?: ComponentProps<typeof Ionicons>["name"];
  cargando?: boolean;
  deshabilitado?: boolean;
  className?: string;
};

export const DEGRADADO_MARCA = ["#0FA3B1", "#0B7285", "#085A69"] as const;

export function Boton({ texto, onPress, variante = "primario", icono, cargando, deshabilitado, className = "" }: Props) {
  const inactivo = deshabilitado || cargando;
  const colorTexto = { primario: "#FFFFFF", secundario: "#0B7285", peligro: "#C92A2A" }[variante];

  const contenido = cargando ? (
    <ActivityIndicator color={colorTexto} />
  ) : (
    <View className="flex-row items-center justify-center gap-2">
      {icono ? <Ionicons name={icono} size={19} color={colorTexto} /> : null}
      <Text className="text-base font-bold" style={{ color: colorTexto }}>
        {texto}
      </Text>
    </View>
  );

  return (
    <Tocable
      onPress={onPress}
      disabled={inactivo}
      vibracion={variante === "primario" ? "media" : "ligera"}
      accessibilityRole="button"
      className={`overflow-hidden rounded-2xl ${inactivo ? "opacity-60" : ""} ${className}`}
      style={
        variante === "primario"
          ? { shadowColor: "#0B7285", shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 5 }
          : undefined
      }
    >
      {variante === "primario" ? (
        <LinearGradient colors={DEGRADADO_MARCA} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingVertical: 15, paddingHorizontal: 16 }}>
          {contenido}
        </LinearGradient>
      ) : (
        <View
          className="rounded-2xl border-2 px-4"
          style={{
            paddingVertical: 13,
            borderColor: variante === "peligro" ? "#FFC9C9" : "#0B7285",
            backgroundColor: variante === "peligro" ? "#FFF5F5" : "#FFFFFF",
          }}
        >
          {contenido}
        </View>
      )}
    </Tocable>
  );
}
