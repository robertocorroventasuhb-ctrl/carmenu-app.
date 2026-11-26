import { Text, View } from "react-native";
import { infoEstado } from "@/lib/formato";
import type { Estado } from "@/lib/tipos";

export function EstadoEtiqueta({ estado }: { estado: Estado }) {
  const e = infoEstado(estado);
  return (
    <View className="self-start rounded-full px-2.5 py-0.5" style={{ backgroundColor: e.fondo }}>
      <Text className="text-xs font-semibold" style={{ color: e.color }}>
        {e.etiqueta}
      </Text>
    </View>
  );
}
