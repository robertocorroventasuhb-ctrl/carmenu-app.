import Ionicons from "@expo/vector-icons/Ionicons";
import { Text, View } from "react-native";
import { iconoCategoria } from "@/lib/categoriaIcono";
import type { Categoria } from "@/lib/tipos";

export function IconoCategoria({ categoria, tam = 28 }: { categoria: Categoria; tam?: number }) {
  return (
    <View
      className="items-center justify-center rounded-full"
      style={{ width: tam, height: tam, backgroundColor: categoria.color }}
    >
      <Ionicons name={iconoCategoria(categoria.nombre)} size={tam * 0.55} color="#fff" />
    </View>
  );
}

export function CategoriaEtiqueta({ categoria, tam = 24 }: { categoria: Categoria; tam?: number }) {
  return (
    <View className="flex-row items-center gap-2">
      <IconoCategoria categoria={categoria} tam={tam} />
      <Text className="text-sm font-bold text-gray-900">{categoria.nombre}</Text>
    </View>
  );
}
