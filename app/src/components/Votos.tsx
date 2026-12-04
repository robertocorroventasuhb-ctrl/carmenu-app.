import Ionicons from "@expo/vector-icons/Ionicons";
import { Text, View } from "react-native";

/** Contador compacto de votos para la lista y la tarjeta del mapa. */
export function Votos({ votos }: { votos: number }) {
  return (
    <View className="flex-row items-center gap-1 rounded-full bg-marca-claro px-2 py-0.5" accessibilityLabel={`${votos} votos`}>
      <Ionicons name="arrow-up" size={13} color="#8E1AAE" />
      <Text className="text-xs font-bold text-marca">{votos}</Text>
    </View>
  );
}
