import { Text, View } from "react-native";
import { infoEstado } from "@/lib/formato";
import type { Estado } from "@/lib/tipos";

export function EstadoEtiqueta({ estado }: { estado: Estado }) {
  const e = infoEstado(estado);
  return (
    <View className="flex-row items-center self-start rounded-full px-2.5 py-1" style={{ backgroundColor: e.fondo }}>
      <View className="mr-1.5 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: e.color }} />
      <Text className="text-xs font-bold" style={{ color: e.color }}>
        {e.etiqueta}
      </Text>
    </View>
  );
}
