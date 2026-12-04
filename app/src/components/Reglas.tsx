import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import type { ComponentProps } from "react";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { NOMBRE_APP, textoSobre } from "@/lib/marca";
import { abrir, URL_PRIVACIDAD, URL_REGLAS } from "@/lib/reglas";
import { Boton, DEGRADADO_MARCA } from "./Boton";
import { Mascota } from "./Mascota";
import { Tocable, vibrar } from "./Tocable";

type Icono = ComponentProps<typeof Ionicons>["name"];

const REGLAS: { icono: Icono; color: string; titulo: string; texto: string }[] = [
  {
    icono: "construct",
    color: "#5B11A8",
    titulo: "Solo problemas públicos",
    texto: "Baches, alumbrado, fugas, postes, basura. Nada de asuntos personales ni propaganda.",
  },
  {
    icono: "eye-off",
    color: "#E0218A",
    titulo: "Sin caras ni placas",
    texto: "No subas fotos donde se reconozca a una persona o la placa de un vehículo.",
  },
  {
    icono: "hand-left",
    color: "#FFD60A",
    titulo: "Sin acusar a nadie",
    texto: "Describe el problema, no a las personas. Nada de nombres, insultos ni amenazas.",
  },
  {
    icono: "shield-checkmark",
    color: "#00B4D8",
    titulo: "Cuidamos entre todos",
    texto: "Si 3 teléfonos avisan que un reporte es inapropiado, se oculta hasta revisarlo.",
  },
];

/** Pantalla que se muestra la primera vez (y cuando cambian las reglas). Hay que aceptar para seguir. */
export function Reglas({ onAceptar }: { onAceptar: () => void }) {
  const [aceptando, setAceptando] = useState(false);

  return (
    <View className="flex-1 bg-gray-50">
      <LinearGradient colors={DEGRADADO_MARCA} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <SafeAreaView edges={["top"]}>
          <View className="items-center px-6 pb-10 pt-2">
            <Animated.View entering={ZoomIn.springify().damping(12)} className="mb-2 flex-row items-end">
              <Animated.View entering={ZoomIn.delay(450).springify().damping(8)} className="mb-28 mr-1">
                <View className="rounded-3xl rounded-br-none border-4 px-4 py-2.5" style={{ backgroundColor: "#FFFFFF", borderColor: "#FFD60A" }}>
                  <Text className="text-lg font-extrabold" style={{ color: "#5B11A8" }}>
                    Buenaaaaas
                  </Text>
                  <Text className="text-lg font-extrabold" style={{ color: "#E0218A" }}>
                    Uuuuhh!!!
                  </Text>
                </View>
              </Animated.View>
              <Mascota alto={160} pose="grito" />
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(80)}>
              <Text className="text-center text-2xl font-extrabold text-white">Bienvenido a {NOMBRE_APP}</Text>
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(140)}>
              <Text className="mt-1 text-center text-sm leading-5 text-white/90">
                Un registro ciudadano para mejorar Ciudad del Carmen. Antes de empezar, estas son las reglas.
              </Text>
            </Animated.View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView className="-mt-5 flex-1 rounded-t-3xl bg-gray-50" contentContainerClassName="px-4 pb-6 pt-5">
        {REGLAS.map((r, i) => (
          <Animated.View
            key={r.titulo}
            entering={FadeInDown.delay(200 + i * 90).springify()}
            className="mb-3 flex-row items-start gap-3 rounded-2xl bg-white p-4 shadow-sm"
          >
            <View className="h-11 w-11 items-center justify-center rounded-xl" style={{ backgroundColor: r.color }}>
              <Ionicons name={r.icono} size={22} color={textoSobre(r.color)} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-extrabold text-gray-900">{r.titulo}</Text>
              <Text className="mt-0.5 text-sm leading-5 text-gray-600">{r.texto}</Text>
            </View>
          </Animated.View>
        ))}

        <Animated.View entering={FadeInDown.delay(600)} className="mt-1 rounded-2xl bg-marca-claro p-4">
          <View className="flex-row items-center gap-2">
            <Ionicons name="lock-closed" size={16} color="#5B11A8" />
            <Text className="text-sm font-bold text-marca-oscuro">Tu privacidad</Text>
          </View>
          <Text className="mt-1 text-sm leading-5 text-marca-oscuro">
            No pedimos tu nombre ni crear cuenta. En el mapa público, el punto se muestra aproximado (unos 30 m).
          </Text>
          <View className="mt-3 flex-row flex-wrap gap-4">
            <Tocable onPress={() => abrir(URL_PRIVACIDAD)} accessibilityRole="link">
              <Text className="text-sm font-bold text-marca underline">Aviso de privacidad</Text>
            </Tocable>
            <Tocable onPress={() => abrir(URL_REGLAS)} accessibilityRole="link">
              <Text className="text-sm font-bold text-marca underline">Reglas completas</Text>
            </Tocable>
          </View>
        </Animated.View>
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={{ backgroundColor: "#FFFFFF", borderTopWidth: 1, borderTopColor: "#F1F3F5" }}>
        <View className="px-4 pb-3 pt-3">
        <Text className="mb-2 text-center text-xs text-gray-500">
          Al tocar “Acepto” confirmas que leíste y aceptas las reglas de uso y el aviso de privacidad.
        </Text>
        <Boton
          texto="Acepto, empezar"
          icono="checkmark-circle"
          cargando={aceptando}
          onPress={() => {
            setAceptando(true);
            vibrar("exito");
            onAceptar();
          }}
        />
        </View>
      </SafeAreaView>
    </View>
  );
}
