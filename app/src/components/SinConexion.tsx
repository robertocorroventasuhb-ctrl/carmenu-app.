import Ionicons from "@expo/vector-icons/Ionicons";
import { Text, View } from "react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";

import { C } from "@/lib/marca";
import { Boton } from "./Boton";
import { Mascota } from "./Mascota";
import { Tocable } from "./Tocable";

/** Distingue "no hay internet" de "el servidor falló" a partir del mensaje de la API. */
function titulo(mensaje: string) {
  return /conexi[oó]n|internet/i.test(mensaje) ? "¡Uy! No hay conexión" : "¡Uy! Algo falló";
}

/** Pantalla completa con la mascota asustada, para cuando la app no puede cargar nada. */
export function SinConexion({ mensaje, onReintentar }: { mensaje: string; onReintentar?: () => void }) {
  return (
    <View className="items-center px-8 py-10">
      <Animated.View entering={ZoomIn.springify().damping(10)}>
        <Mascota alto={190} pose="susto" />
      </Animated.View>
      <Animated.View entering={FadeIn.delay(150)} className="items-center">
        <Text className="mt-5 text-center text-2xl font-extrabold" style={{ color: C.morado }}>
          {titulo(mensaje)}
        </Text>
        <Text className="mt-2 text-center text-base text-gray-600">{mensaje}</Text>
      </Animated.View>
      {onReintentar ? <Boton texto="Intentar de nuevo" icono="refresh" onPress={onReintentar} className="mt-6 self-stretch" /> : null}
    </View>
  );
}

/** Aviso compacto con la mascota asustada, para cuando ya hay algo en pantalla. */
export function AvisoSinConexion({ mensaje, onReintentar }: { mensaje: string; onReintentar?: () => void }) {
  return (
    <Tocable onPress={onReintentar} disabled={!onReintentar} className="flex-row items-center gap-3 rounded-2xl border-2 bg-white px-3 py-2" style={{ borderColor: C.amarillo }}>
      <Mascota alto={64} pose="susto" flotar={false} />
      <View className="flex-1">
        <Text className="font-extrabold" style={{ color: C.morado }}>
          {titulo(mensaje)}
        </Text>
        <Text className="text-xs text-gray-600">{mensaje}</Text>
      </View>
      {onReintentar ? <Ionicons name="refresh" size={20} color={C.magenta} /> : null}
    </Tocable>
  );
}
