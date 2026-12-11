import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { Contador } from "@/components/Contador";
import { Mascota } from "@/components/Mascota";
import { EstadoEtiqueta } from "@/components/EstadoEtiqueta";
import { AvisoSinConexion } from "@/components/SinConexion";
import { Tocable } from "@/components/Tocable";
import { obtenerEstadisticas, obtenerReportes } from "@/lib/api";
import { ilustracionCategoria } from "@/lib/categoriaIlustracion";
import { folio } from "@/lib/formato";
import { C, DEGRADADO, DEGRADADO_AMARILLO, LEMA, NOMBRE_APP, textoSobre } from "@/lib/marca";
import { mostrarInfoPrivacidad } from "@/lib/reglas";
import type { Estadisticas, Reporte } from "@/lib/tipos";
import { useCategorias } from "@/lib/useCategorias";

export default function Inicio() {
  const { categorias } = useCategorias();
  const [stats, setStats] = useState<Estadisticas | null>(null);
  const [recientes, setRecientes] = useState<Reporte[]>([]);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setError(null);
    await Promise.all([
      obtenerEstadisticas().then(setStats).catch(() => {}),
      obtenerReportes({})
        .then((r) => setRecientes(r.reportes.slice(0, 6)))
        .catch((e: Error) => setError(e.message)),
    ]);
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  return (
    <View className="flex-1" style={{ backgroundColor: C.fondo }}>
      {/* Barra superior con el nombre de la app */}
      <LinearGradient colors={DEGRADADO} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
        <SafeAreaView edges={["top"]}>
          <View className="flex-row items-center gap-2.5 px-4 pb-3 pt-2">
            <View className="h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: C.amarillo }}>
              <Ionicons name="heart" size={20} color={C.magenta} />
            </View>
            <View className="flex-1">
              <Text className="text-xl font-extrabold text-white">{NOMBRE_APP}</Text>
            </View>
            <Tocable
              onPress={mostrarInfoPrivacidad}
              accessibilityRole="button"
              accessibilityLabel="Privacidad y reglas de uso"
              className="h-9 w-9 items-center justify-center rounded-full bg-white/20"
            >
              <Ionicons name="shield-checkmark-outline" size={20} color="#fff" />
            </Tocable>
          </View>
        </SafeAreaView>
        <View style={{ height: 4, backgroundColor: C.amarillo }} />
      </LinearGradient>

      <ScrollView
        contentContainerClassName="pb-8"
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={async () => {
              setRefrescando(true);
              await cargar();
              setRefrescando(false);
            }}
            tintColor={C.morado}
            colors={[C.morado]}
          />
        }
      >
        {/* Tarjeta principal con el contador de resueltos */}
        <Animated.View entering={FadeInDown.springify().damping(16)} className="mx-4 mt-4 overflow-hidden rounded-3xl"
          style={{ shadowColor: C.morado, shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 8 }}
        >
          <LinearGradient colors={[C.morado, C.morado, C.magenta]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 18 }}>
            {/* Círculos decorativos */}
            <View style={{ position: "absolute", right: -26, top: -26, width: 140, height: 140, borderRadius: 70, backgroundColor: C.amarillo, opacity: 0.95 }} />
            <View style={{ position: "absolute", right: 112, top: 14, width: 22, height: 22, borderRadius: 11, backgroundColor: C.amarillo }} />
            <View style={{ position: "absolute", right: 122, top: 86, width: 12, height: 12, borderRadius: 6, backgroundColor: C.magenta }} />
            <Mascota alto={126} style={{ position: "absolute", right: 10, top: 6 }} />

            <Text className="pr-28 text-sm font-bold text-white/85">¡Hola, vecina o vecino!</Text>
            <Text className="mt-0.5 pr-28 text-2xl font-extrabold leading-8 text-white">¿Qué mejoramos hoy en Carmen?</Text>

            <View className="mt-5 flex-row gap-2">
              <Dato numero={stats?.resueltos} etiqueta="Concluidos" color={C.magenta} icono="checkmark-circle" />
              <Dato numero={stats?.enProceso} etiqueta="En proceso" color={C.amarillo} icono="time" />
              <Dato numero={stats?.total} etiqueta="Reportes" color="#FFFFFF" icono="megaphone" />
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Cuadrícula de categorías (estilo botones grandes) */}
        <Text className="mx-4 mb-2 mt-6 text-lg font-extrabold text-gray-900">Reporta un problema</Text>
        <View className="flex-row flex-wrap px-3">
          {categorias.map((c, i) => {
            const ancha = categorias.length % 2 === 1 && i === categorias.length - 1;
            return (
              <Animated.View key={c.id} entering={FadeInDown.delay(80 + i * 60).springify()} style={{ width: ancha ? "100%" : "50%", padding: 5 }}>
                <Tocable
                  onPress={() => router.push({ pathname: "/reportar", params: { categoria: String(c.id) } })}
                  escala={0.93}
                  vibracion="media"
                  accessibilityRole="button"
                  accessibilityLabel={`Reportar ${c.nombre}`}
                  className="overflow-hidden rounded-3xl"
                  style={{ shadowColor: c.color, shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 5 }}
                >
                  <View style={{ backgroundColor: c.color, height: ancha ? 104 : 160, padding: 12, flexDirection: ancha ? "row" : "column", alignItems: ancha ? "center" : "flex-start", justifyContent: "space-between", gap: 10 }}>
                    <View style={{ position: "absolute", right: -22, top: -22, width: 96, height: 96, borderRadius: 48, backgroundColor: "rgba(255,255,255,0.14)" }} />
                    <Image
                      source={ilustracionCategoria(c.nombre)}
                      style={ancha ? { width: 80, height: 80 } : { width: 84, height: 84, alignSelf: "center" }}
                      contentFit="contain"
                      accessibilityIgnoresInvertColors
                    />
                    <Text className={`text-base font-extrabold leading-5 ${ancha ? "flex-1 text-lg" : ""}`} style={{ color: textoSobre(c.color) }}>{c.nombre}</Text>
                  </View>
                </Tocable>
              </Animated.View>
            );
          })}
        </View>

        {/* Botón grande para reportar sin elegir categoría */}
        <Animated.View entering={FadeInDown.delay(450).springify()} className="mx-4 mt-3">
          <Tocable
            onPress={() => router.push("/reportar")}
            escala={0.95}
            vibracion="media"
            accessibilityRole="button"
            className="overflow-hidden rounded-3xl"
            style={{ shadowColor: "#5B11A8", shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 }}
          >
            <LinearGradient colors={DEGRADADO_AMARILLO} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 17 }}
            >
              <Ionicons name="camera" size={24} color={C.morado} />
              <Text className="text-lg font-extrabold" style={{ color: C.morado }}>
                Tomar foto y reportar
              </Text>
            </LinearGradient>
          </Tocable>
        </Animated.View>

        {error ? (
          <View className="mx-4 mt-4">
            <AvisoSinConexion mensaje={error} onReintentar={cargar} />
          </View>
        ) : null}

        {/* Lo más reciente */}
        {recientes.length ? (
          <>
            <View className="mx-4 mb-2 mt-7 flex-row items-center justify-between">
              <Text className="text-lg font-extrabold text-gray-900">Lo más reciente</Text>
              <Tocable onPress={() => router.push("/lista")} accessibilityRole="link">
                <Text className="text-sm font-bold" style={{ color: C.morado }}>
                  Ver todos
                </Text>
              </Tocable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="px-4 gap-3">
              {recientes.map((r, i) => (
                <Animated.View key={r.id} entering={FadeInRight.delay(120 + i * 70).springify()}>
                  <Tocable
                    onPress={() => router.push({ pathname: "/reporte/[id]", params: { id: r.id } })}
                    escala={0.95}
                    className="w-44 overflow-hidden rounded-2xl bg-white"
                    style={{ shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 }}
                  >
                    <Image source={{ uri: r.fotoUrl }} style={{ width: "100%", height: 96 }} contentFit="cover" transition={200} />
                    <View className="absolute left-2 top-2 rounded-full px-2 py-0.5" style={{ backgroundColor: r.categoria.color }}>
                      <Text className="text-[11px] font-extrabold text-white">{r.categoria.nombre}</Text>
                    </View>
                    <View className="gap-1.5 p-2.5">
                      <Text className="text-[11px] font-bold text-gray-400">{folio(r.folio)}</Text>
                      <Text className="text-xs leading-4 text-gray-800" numberOfLines={2}>
                        {r.descripcion}
                      </Text>
                      <EstadoEtiqueta estado={r.estado} />
                    </View>
                  </Tocable>
                </Animated.View>
              ))}
            </ScrollView>
          </>
        ) : null}

        <Text className="mx-4 mt-8 text-center text-xs text-gray-400">{LEMA}</Text>
      </ScrollView>
    </View>
  );
}

function Dato({ numero, etiqueta, color, icono }: { numero?: number; etiqueta: string; color: string; icono: "checkmark-circle" | "time" | "megaphone" }) {
  return (
    <View className="flex-1 rounded-2xl bg-white/15 px-2.5 py-2.5">
      <Ionicons name={icono} size={16} color={color} />
      {numero === undefined ? (
        <Text className="mt-1 text-2xl font-extrabold text-white">–</Text>
      ) : (
        <Contador valor={numero} className="mt-1 text-2xl font-extrabold text-white" />
      )}
      <Text className="text-[11px] font-bold text-white/85">{etiqueta}</Text>
    </View>
  );
}
