import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { IconoCategoria } from "@/components/CategoriaEtiqueta";
import { Chip } from "@/components/Chip";
import { MascotaCara } from "@/components/Mascota";
import { EstadoEtiqueta } from "@/components/EstadoEtiqueta";
import { AvisoSinConexion, SinConexion } from "@/components/SinConexion";
import { Tocable } from "@/components/Tocable";
import { Votos } from "@/components/Votos";
import { obtenerReportes } from "@/lib/api";
import { iconoCategoria } from "@/lib/categoriaIcono";
import { mostrarInfoPrivacidad } from "@/lib/reglas";
import { ESTADOS, fechaCorta, folio } from "@/lib/formato";
import { DEGRADADO } from "@/lib/marca";
import type { Estado, Reporte } from "@/lib/tipos";
import { useCategorias } from "@/lib/useCategorias";

export default function Lista() {
  const { categorias } = useCategorias();
  const [categoria, setCategoria] = useState<number | undefined>();
  const [estado, setEstado] = useState<Estado | undefined>();

  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [siguiente, setSiguiente] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const peticion = useRef(0);

  const cargarPrimera = useCallback(
    async (esRefresco = false) => {
      const n = ++peticion.current;
      esRefresco ? setRefrescando(true) : setCargando(true);
      setError(null);
      try {
        const r = await obtenerReportes({ categoria, estado });
        if (n !== peticion.current) return;
        setReportes(r.reportes);
        setSiguiente(r.siguiente);
      } catch (e) {
        if (n === peticion.current) setError((e as Error).message);
      } finally {
        if (n === peticion.current) {
          setCargando(false);
          setRefrescando(false);
        }
      }
    },
    [categoria, estado],
  );

  useEffect(() => {
    cargarPrimera();
  }, [cargarPrimera]);

  async function cargarMas() {
    if (!siguiente || cargando || refrescando) return;
    const n = peticion.current;
    setCargando(true);
    try {
      const r = await obtenerReportes({ categoria, estado, cursor: siguiente });
      if (n !== peticion.current) return;
      setReportes((prev) => [...prev, ...r.reportes]);
      setSiguiente(r.siguiente);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      if (n === peticion.current) setCargando(false);
    }
  }

  return (
    <View className="flex-1 bg-gray-50">
      <LinearGradient colors={DEGRADADO} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
        <SafeAreaView edges={["top"]}>
          <View className="flex-row items-start px-4 pb-4 pt-3">
            <View className="flex-1">
              <Text className="text-2xl font-extrabold text-white">Reportes</Text>
              <Text className="text-sm text-white/85">Lo que la gente está viendo en Ciudad del Carmen</Text>
            </View>
            <Tocable
              onPress={mostrarInfoPrivacidad}
              accessibilityRole="button"
              accessibilityLabel="Privacidad y reglas de uso"
              className="h-10 w-10 items-center justify-center rounded-full bg-white/20"
            >
              <Ionicons name="shield-checkmark-outline" size={22} color="#fff" />
            </Tocable>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View className="-mt-2 rounded-t-3xl bg-gray-50 pb-1 pt-3">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="px-4 py-1">
          <Chip etiqueta="Todas" icono="apps" activo={!categoria} onPress={() => setCategoria(undefined)} />
          {categorias.map((c) => (
            <Chip
              key={c.id}
              etiqueta={c.nombre}
              color={c.color}
              icono={iconoCategoria(c.nombre)}
              activo={categoria === c.id}
              onPress={() => setCategoria(categoria === c.id ? undefined : c.id)}
            />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="px-4 py-1">
          <Chip etiqueta="Todos los estados" activo={!estado} onPress={() => setEstado(undefined)} />
          {ESTADOS.map((e) => (
            <Chip
              key={e.valor}
              etiqueta={e.etiqueta}
              color={e.color}
              activo={estado === e.valor}
              onPress={() => setEstado(estado === e.valor ? undefined : e.valor)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={reportes}
        keyExtractor={(r) => r.id}
        renderItem={({ item, index }) => <Fila reporte={item} indice={index} />}
        contentContainerClassName="px-4 pb-6 pt-2"
        onEndReached={cargarMas}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={refrescando} onRefresh={() => cargarPrimera(true)} colors={["#8E1AAE"]} tintColor="#8E1AAE" />
        }
        ListEmptyComponent={
          cargando ? undefined : (
            error ? (
              <SinConexion mensaje={error} onReintentar={() => cargarPrimera()} />
            ) : (
              <View className="items-center p-10">
                <MascotaCara tam={96} />
                <Text className="mt-3 text-center text-gray-600">¡Nada por aquí! Todavía no hay reportes con estos filtros.</Text>
              </View>
            )
          )
        }
        ListFooterComponent={
          cargando ? (
            <View className="p-6">
              <ActivityIndicator color="#8E1AAE" />
            </View>
          ) : error && reportes.length ? (
            <View className="py-3">
              <AvisoSinConexion mensaje={error} onReintentar={cargarMas} />
            </View>
          ) : undefined
        }
      />
    </View>
  );
}

function Fila({ reporte, indice }: { reporte: Reporte; indice: number }) {
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(indice, 8) * 60).springify().damping(16)}>
      <Tocable
        onPress={() => router.push({ pathname: "/reporte/[id]", params: { id: reporte.id } })}
        escala={0.97}
        className="mb-3 flex-row gap-3 rounded-3xl bg-white p-3"
        style={{ shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2 }}
      >
        <View>
          <Image
            source={{ uri: reporte.fotoUrl }}
            style={{ width: 84, height: 84, borderRadius: 18, backgroundColor: "#E5E7EB" }}
            contentFit="cover"
            transition={200}
          />
          <View className="absolute -bottom-1 -right-1 rounded-full border-2 border-white">
            <IconoCategoria categoria={reporte.categoria} tam={26} />
          </View>
        </View>
        <View className="flex-1 justify-between">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-extrabold text-gray-900" style={{ color: reporte.categoria.color }}>
              {reporte.categoria.nombre}
            </Text>
            <Text className="text-xs text-gray-400">
              {folio(reporte.folio)} · {fechaCorta(reporte.creadoEn)}
            </Text>
          </View>
          <Text className="my-1 text-sm leading-5 text-gray-700" numberOfLines={2}>
            {reporte.descripcion}
          </Text>
          <View className="flex-row items-center justify-between">
            <EstadoEtiqueta estado={reporte.estado} />
            <Votos votos={reporte.votos} />
          </View>
        </View>
      </Tocable>
    </Animated.View>
  );
}

