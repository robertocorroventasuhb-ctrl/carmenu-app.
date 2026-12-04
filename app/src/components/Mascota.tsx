import { Image } from "expo-image";
import { useEffect } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";

// Poses de cuerpo completo, con su proporción (ancho / alto).
const POSES = {
  saludo: { imagen: require("../../assets/mascota.png"), proporcion: 321 / 600 },
  pulgar: { imagen: require("../../assets/mascota-pulgar.png"), proporcion: 364 / 600 },
  susto: { imagen: require("../../assets/mascota-susto.png"), proporcion: 397 / 600 },
  grito: { imagen: require("../../assets/mascota-grito.png"), proporcion: 428 / 600 },
};
export type PoseMascota = keyof typeof POSES;

/** La mascota de cuerpo completo, con un vaivén suave para que se vea viva. */
export function Mascota({
  alto = 160,
  pose = "saludo",
  flotar = true,
  style,
}: {
  alto?: number;
  pose?: PoseMascota;
  flotar?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { imagen, proporcion } = POSES[pose];
  const y = useSharedValue(0);
  useEffect(() => {
    if (!flotar) return;
    y.value = withRepeat(
      withSequence(
        withTiming(-6, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [flotar, y]);
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <Animated.View style={[estilo, style]} accessible accessibilityLabel="Mascota de la app" pointerEvents="none">
      <Image source={imagen} style={{ width: alto * proporcion, height: alto }} contentFit="contain" />
    </Animated.View>
  );
}

/** Carita de la mascota en círculo, para avisos y pantallas vacías. */
export function MascotaCara({ tam = 72 }: { tam?: number }) {
  return (
    <Image
      source={require("../../assets/mascota-cara.png")}
      style={{ width: tam, height: tam }}
      contentFit="contain"
      accessibilityLabel="Mascota de la app"
    />
  );
}
