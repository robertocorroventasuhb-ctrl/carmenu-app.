import { Text, View } from "react-native";
import type { Categoria } from "@/lib/tipos";

export function CategoriaEtiqueta({ categoria }: { categoria: Categoria }) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View className="h-3 w-3 rounded-full" style={{ backgroundColor: categoria.color }} />
      <Text className="text-sm font-semibold text-gray-900">{categoria.nombre}</Text>
    </View>
  );
}
