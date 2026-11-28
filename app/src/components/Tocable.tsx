import * as Haptics from "expo-haptics";
import { cssInterop } from "nativewind";
import type { ReactNode } from "react";
import { Platform, Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";

const PressableAnimado = Animated.createAnimatedComponent(Pressable);
cssInterop(PressableAnimado, { className: "style" });

export type TocableProps = Omit<PressableProps, "style" | "children"> & {
  className?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  /** Cuánto se encoge al tocarlo (1 = nada). */
  escala?: number;
  /** Intensidad de la vibración ligera al tocar. */
  vibracion?: "ligera" | "media" | "ninguna";
};

export function vibrar(tipo: "ligera" | "media" | "exito" = "ligera") {
  if (Platform.OS === "web") return;
  const p =
    tipo === "exito"
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : Haptics.impactAsync(tipo === "media" ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
  p.catch(() => {});
}

/**
 * Botón base de toda la app: se encoge con un resorte al presionarlo, rebota al soltarlo
 * y da una vibración ligera.
 */
export function Tocable({ escala = 0.95, vibracion = "ligera", onPressIn, onPressOut, onPress, style, disabled, ...props }: TocableProps) {
  const s = useSharedValue(1);
  const animado = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));

  return (
    <PressableAnimado
      {...props}
      disabled={disabled}
      style={[style, animado]}
      onPressIn={(e) => {
        s.value = withTiming(escala, { duration: 90 });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        s.value = withSequence(withSpring(1.04, { damping: 6, stiffness: 400 }), withSpring(1, { damping: 10, stiffness: 300 }));
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (vibracion !== "ninguna") vibrar(vibracion);
        onPress?.(e);
      }}
    />
  );
}
