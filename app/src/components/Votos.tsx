import Ionicons from "@expo/vector-icons/Ionicons";
import { Text, View } from "react-native";

/** Contador compacto de votos para la lista y la tarjeta del mapa. */
export function Votos({ votos }: { votos: number }) {
  return (
    <View className="flex-row items-center gap-1" accessibilityLabel={`${votos} votos`}>
      <Ionicons name="arrow-up-circle" size={16} color="#0B7285" />
      <Text className="text-xs font-semibold text-marca">{votos}</Text>
    </View>
  );
}
