import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { Link, router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";
import { CategoriaEtiqueta } from "@/components/CategoriaEtiqueta";
import { EstadoEtiqueta } from "@/components/EstadoEtiqueta";
import { Votos } from "@/components/Votos";
import { obtenerReportesMapa } from "@/lib/api";
import { REGION_CARMEN } from "@/lib/config";
import type { Reporte } from "@/lib/tipos";

const proveedorMapa = Platform.OS === "android" ? PROVIDER_GOOGLE : PROVIDER_DEFAULT;

export default function Inicio() {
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

      <SafeAreaView edges={["top"]} className="absolute left-0 right-0 top-0" pointerEvents="box-none">
        <View className="mx-4 mt-2 rounded-xl bg-white/95 px-4 py-2 shadow" pointerEvents="none">
          <Text className="text-lg font-bold text-gray-900">CarmenU</Text>
          <Text className="text-xs text-gray-600">Reportes ciudadanos de Ciudad del Carmen</Text>
        </View>
        {error ? (
          <Pressable onPress={cargar} className="mx-4 mt-2 rounded-xl bg-red-50 px-4 py-2">
            <Text className="text-sm text-red-800">{error} Toca para reintentar.</Text>
          </Pressable>
        ) : null}
      </SafeAreaView>

      <View className="absolute bottom-4 left-4 right-4" pointerEvents="box-none">
        {seleccionado ? (
          <Link href={{ pathname: "/reporte/[id]", params: { id: seleccionado.id } }} asChild>
            <Pressable className="mb-3 flex-row overflow-hidden rounded-2xl bg-white shadow-lg">
              <Image source={{ uri: seleccionado.fotoUrl }} style={{ width: 96, height: 96 }} contentFit="cover" />
              <View className="flex-1 justify-between p-3">
                <CategoriaEtiqueta categoria={seleccionado.categoria} />
                <View className="flex-row items-center gap-3">
                  <EstadoEtiqueta estado={seleccionado.estado} />
                  <Votos votos={seleccionado.votos} />
                </View>
                <Text className="text-sm font-semibold text-marca">Ver detalle ›</Text>
              </View>
            </Pressable>
          </Link>
        ) : null}

        <Pressable
          onPress={() => router.push("/reportar")}
          accessibilityRole="button"
          className="flex-row items-center justify-center gap-2 self-center rounded-full bg-marca px-7 py-4 shadow-lg"
        >
          <Ionicons name="camera" size={22} color="#fff" />
          <Text className="text-lg font-bold text-white">Reportar problema</Text>
        </Pressable>
      </View>
    </View>
  );
}
