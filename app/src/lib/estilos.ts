import { cssInterop } from "nativewind";
import Animated from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";

// Permite usar className (NativeWind) en las vistas animadas y en los degradados.
cssInterop(Animated.View, { className: "style" });
cssInterop(LinearGradient, { className: "style" });
