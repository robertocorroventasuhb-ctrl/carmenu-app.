import { Image } from "expo-image";
import { useEffect } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";

// Proporción de la imagen de cuerpo completo (ancho / alto).
const PROPORCION = 321 / 600;

/** La mascota de cuerpo completo, con un vaivén suave para que se vea viva. */
export function Mascota({ alto = 160, flotar = true, style }: { alto?: number; flotar?: boolean; style?: StyleProp<ViewStyle> }) {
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
      <Image source={require("../../assets/mascota.png")} style={{ width: alto * PROPORCION, height: alto }} contentFit="contain" />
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
