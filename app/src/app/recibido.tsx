import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { Boton } from "@/components/Boton";
import { Mascota } from "@/components/Mascota";
import { folio as formatoFolio } from "@/lib/formato";
import { C, DEGRADADO } from "@/lib/marca";

const PASOS = [
  { icono: "map" as const, titulo: "Ya está en el mapa", texto: "Cualquier vecino puede verlo y votar por él." },
  { icono: "people" as const, titulo: "Los vecinos lo apoyan", texto: "Entre más votos, más prioridad tiene." },
  { icono: "construct" as const, titulo: "Seguimiento", texto: "El equipo revisa el reporte y actualiza su estado: Registrado, En proceso o Concluido." },
];

/** Confeti simple: círculos de colores que caen y se desvanecen. */
function Confeti({ color, x, retraso }: { color: string; x: number; retraso: number }) {
  const y = useSharedValue(-20);
  const o = useSharedValue(1);
  useEffect(() => {
    y.value = withDelay(retraso, withTiming(260, { duration: 1600 }));
    o.value = withDelay(retraso + 900, withTiming(0, { duration: 700 }));
  }, [o, retraso, y]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }], opacity: o.value }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: "absolute", top: 0, left: `${x}%`, width: 10, height: 10, borderRadius: 3, backgroundColor: color }, estilo]}
    />
  );
}

const COLORES = [C.amarillo, C.magenta, C.lilaMedio, C.amarillo, "#FFFFFF"];

export default function Recibido() {
  const { id, folio } = useLocalSearchParams<{ id: string; folio: string }>();
  const latido = useSharedValue(1);
  useEffect(() => {
    latido.value = withDelay(700, withRepeat(withSequence(withSpring(1.08), withSpring(1)), 3, false));
  }, [latido]);
  const estiloLatido = useAnimatedStyle(() => ({ transform: [{ scale: latido.value }] }));

  return (
    <View className="flex-1" style={{ backgroundColor: C.fondo }}>
      <LinearGradient colors={DEGRADADO} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <SafeAreaView edges={["top"]}>
          <View className="items-center overflow-hidden px-6 pb-14 pt-3">
            {Array.from({ length: 18 }, (_, i) => (
              <Confeti key={i} color={COLORES[i % COLORES.length]!} x={(i * 37) % 96} retraso={(i % 6) * 90} />
            ))}
            <View className="flex-row items-end">
              <Animated.View entering={ZoomIn.delay(250).springify().damping(9)} style={[estiloLatido, { marginRight: -6, marginBottom: 70, zIndex: 1 }]}>
                <View className="h-16 w-16 items-center justify-center rounded-full border-4 border-white" style={{ backgroundColor: C.amarillo }}>
                  <Ionicons name="checkmark" size={38} color={C.morado} />
                </View>
              </Animated.View>
              <Mascota alto={160} pose="pulgar" />
            </View>
            <Animated.View entering={FadeInDown.delay(200)}>
              <Text className="mt-4 text-center text-3xl font-extrabold text-white">¡Reporte recibido!</Text>
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(280)}>
              <Text className="mt-1 text-center text-sm text-white/90">Gracias por ayudar a mejorar Ciudad del Carmen.</Text>
            </Animated.View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View className="-mt-9 px-4">
        <Animated.View
          entering={FadeInDown.delay(380).springify()}
          className="items-center rounded-3xl bg-white p-5"
          style={{ shadowColor: C.morado, shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 6 }}
        >
          <Text className="text-xs font-bold uppercase tracking-widest text-gray-500">Tu folio</Text>
          <Text className="mt-1 text-4xl font-extrabold" style={{ color: C.morado, fontVariant: ["tabular-nums"] }}>
            {formatoFolio(Number(folio) || 0)}
          </Text>
          <Text className="mt-1 text-center text-xs text-gray-500">Guárdalo para dar seguimiento a tu reporte.</Text>
        </Animated.View>

        <Text className="mb-2 ml-1 mt-6 text-base font-extrabold text-gray-900">¿Qué sigue?</Text>
        {PASOS.map((p, i) => (
          <Animated.View key={p.titulo} entering={FadeInDown.delay(480 + i * 90).springify()} className="mb-2 flex-row items-start gap-3 rounded-2xl bg-white p-3.5">
            <View className="h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: C.lila }}>
              <Ionicons name={p.icono} size={18} color={C.morado} />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-extrabold text-gray-900">
                {i + 1}. {p.titulo}
              </Text>
              <Text className="text-xs leading-5 text-gray-600">{p.texto}</Text>
            </View>
          </Animated.View>
        ))}
      </View>

      <SafeAreaView edges={["bottom"]} style={{ marginTop: "auto" }}>
        <View className="gap-2 px-4 pb-3 pt-2">
          <Boton texto="Ver mi reporte" icono="eye" onPress={() => router.replace({ pathname: "/reporte/[id]", params: { id } })} />
          <Boton variante="secundario" texto="Volver al inicio" icono="home" onPress={() => router.dismissTo("/")} />
        </View>
      </SafeAreaView>
    </View>
  );
}
