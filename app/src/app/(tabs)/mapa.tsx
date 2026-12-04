import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Platform, Text, View } from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE } from "react-native-maps";
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  FadeOutDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { CategoriaEtiqueta } from "@/components/CategoriaEtiqueta";
import { EstadoEtiqueta } from "@/components/EstadoEtiqueta";
import { Tocable } from "@/components/Tocable";
import { Votos } from "@/components/Votos";
import { obtenerReportesMapa } from "@/lib/api";
import { REGION_CARMEN } from "@/lib/config";
import { C, DEGRADADO, DEGRADADO_AMARILLO, LEMA, NOMBRE_APP } from "@/lib/marca";
import type { Reporte } from "@/lib/tipos";

const proveedorMapa = Platform.OS === "android" ? PROVIDER_GOOGLE : PROVIDER_DEFAULT;

export default function Mapa() {
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [seleccionado, setSeleccionado] = useState<Reporte | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(() => {
    setError(null);
    obtenerReportesMapa()
      .then(setReportes)
      .catch((e: Error) => setError(e.message));
  }, []);

  // Recarga los puntos cada vez que se vuelve a esta pestaña (por ejemplo, tras crear un reporte).
  useFocusEffect(cargar);

  // Halo que "respira" detrás del botón principal para invitar a reportar.
  const halo = useSharedValue(0);
  useEffect(() => {
    halo.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1, false);
  }, [halo]);
  const estiloHalo = useAnimatedStyle(() => ({
    opacity: 0.45 * (1 - halo.value),
    transform: [{ scaleX: 1 + halo.value * 0.12 }, { scaleY: 1 + halo.value * 0.45 }],
  }));

  return (
    <View className="flex-1 bg-white">
      <MapView
        provider={proveedorMapa}
        style={{ flex: 1 }}
        initialRegion={REGION_CARMEN}
        toolbarEnabled={false}
        onPress={(e) => {
          if (e.nativeEvent.action !== "marker-press") setSeleccionado(null);
        }}
      >
        {reportes.map((r) => (
          <Marker
            key={r.id}
            coordinate={{ latitude: Number(r.latitud), longitude: Number(r.longitud) }}
            pinColor={r.categoria.color}
            onPress={() => setSeleccionado(r)}
            tracksViewChanges={false}
          />
        ))}
      </MapView>

      {/* Encabezado con degradado */}
      <SafeAreaView edges={["top"]} className="absolute left-0 right-0 top-0" pointerEvents="box-none">
        <Animated.View entering={FadeInDown.springify().damping(16)} className="mx-4 mt-2 overflow-hidden rounded-3xl" pointerEvents="none"
          style={{ shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 }}
        >
          <LinearGradient
            colors={DEGRADADO}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, gap: 12 }}
          >
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/20">
              <Ionicons name="location" size={26} color="#FFD60A" />
            </View>
            <View className="flex-1">
              <Text className="text-xl font-extrabold text-white">{NOMBRE_APP}</Text>
              <Text className="text-xs text-white/85">{LEMA}</Text>
            </View>
            <View className="items-center rounded-2xl bg-white/20 px-3 py-1.5">
              <Text className="text-lg font-extrabold text-white">{reportes.length}</Text>
              <Text className="text-[10px] font-semibold text-white/90">reportes</Text>
            </View>
          </LinearGradient>
        </Animated.View>
        {error ? (
          <Tocable onPress={cargar} className="mx-4 mt-2 flex-row items-center gap-2 rounded-2xl bg-red-50 px-4 py-3">
            <Ionicons name="refresh" size={16} color="#C92A2A" />
            <Text className="flex-1 text-sm text-red-800">{error} Toca para reintentar.</Text>
          </Tocable>
        ) : null}
      </SafeAreaView>

      <View className="absolute bottom-5 left-4 right-4" pointerEvents="box-none">
        {seleccionado ? (
          <Animated.View key={seleccionado.id} entering={FadeInUp.springify().damping(15)} exiting={FadeOutDown.duration(150)}>
            <Tocable
              onPress={() => router.push({ pathname: "/reporte/[id]", params: { id: seleccionado.id } })}
              escala={0.97}
              className="mb-4 flex-row overflow-hidden rounded-3xl bg-white"
              style={{ shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 8 }}
            >
              <Image source={{ uri: seleccionado.fotoUrl }} style={{ width: 112, height: 112 }} contentFit="cover" transition={200} />
              <View className="flex-1 justify-between p-3">
                <CategoriaEtiqueta categoria={seleccionado.categoria} />
                <View className="flex-row items-center gap-2">
                  <EstadoEtiqueta estado={seleccionado.estado} />
                  <Votos votos={seleccionado.votos} />
                </View>
                <View className="flex-row items-center">
                  <Text className="text-sm font-bold text-marca">Ver detalle</Text>
                  <Ionicons name="chevron-forward" size={16} color="#8E1AAE" />
                </View>
              </View>
            </Tocable>
          </Animated.View>
        ) : null}

        <View className="items-center justify-center self-center">
          <Animated.View
            pointerEvents="none"
            className="absolute rounded-full bg-amarillo"
            style={[{ top: 0, bottom: 0, left: 0, right: 0 }, estiloHalo]}
          />
          <Tocable
            onPress={() => router.push("/reportar")}
            escala={0.9}
            vibracion="media"
            accessibilityRole="button"
            className="overflow-hidden rounded-full"
            style={{ shadowColor: "#B08800", shadowOpacity: 0.45, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 10 }}
          >
            <LinearGradient
              colors={DEGRADADO_AMARILLO}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 28, paddingVertical: 16 }}
            >
              <Ionicons name="camera" size={24} color={C.moradoProfundo} />
              <Text className="text-lg font-extrabold" style={{ color: C.moradoProfundo }}>
                Reportar problema
              </Text>
            </LinearGradient>
          </Tocable>
        </View>
      </View>
    </View>
  );
}
