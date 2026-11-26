import { Pressable, Text, View } from "react-native";

type Props = {
  etiqueta: string;
  activo: boolean;
  onPress: () => void;
  color?: string;
};

export function Chip({ etiqueta, activo, onPress, color }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: activo }}
      className={`mr-2 flex-row items-center rounded-full border px-3 py-1.5 ${
        activo ? "border-marca bg-marca" : "border-gray-300 bg-white"
      }`}
    >
      {color ? <View className="mr-1.5 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} /> : null}
      <Text className={`text-sm ${activo ? "font-semibold text-white" : "text-gray-700"}`}>{etiqueta}</Text>
    </Pressable>
  );
}
