import { Image } from "expo-image";
import { Link } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { CategoriaEtiqueta } from "@/components/CategoriaEtiqueta";
import { Chip } from "@/components/Chip";
import { EstadoEtiqueta } from "@/components/EstadoEtiqueta";
import { Votos } from "@/components/Votos";
import { obtenerReportes } from "@/lib/api";
import { ESTADOS, fechaCorta } from "@/lib/formato";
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

  const filtros = (
    <View className="border-b border-gray-200 bg-white py-2">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="px-4">
        <Chip etiqueta="Todas" activo={!categoria} onPress={() => setCategoria(undefined)} />
        {categorias.map((c) => (
          <Chip
            key={c.id}
            etiqueta={c.nombre}
            color={c.color}
            activo={categoria === c.id}
            onPress={() => setCategoria(categoria === c.id ? undefined : c.id)}
          />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="mt-2 px-4">
        <Chip etiqueta="Todos los estados" activo={!estado} onPress={() => setEstado(undefined)} />
        {ESTADOS.map((e) => (
          <Chip
            key={e.valor}
            etiqueta={e.etiqueta}
            activo={estado === e.valor}
            onPress={() => setEstado(estado === e.valor ? undefined : e.valor)}
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-50">
      {filtros}
      <FlatList
        data={reportes}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => <Fila reporte={item} />}
        onEndReached={cargarMas}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={refrescando} onRefresh={() => cargarPrimera(true)} colors={["#0B7285"]} tintColor="#0B7285" />
        }
        ItemSeparatorComponent={() => <View className="h-px bg-gray-200" />}
        ListEmptyComponent={
          cargando ? undefined : (
            <View className="items-center p-8">
              <Text className="text-center text-gray-600">
                {error ?? "Todavía no hay reportes con estos filtros."}
              </Text>
            </View>
          )
        }
        ListFooterComponent={
          cargando ? (
            <View className="p-6">
              <ActivityIndicator color="#0B7285" />
            </View>
          ) : error && reportes.length ? (
            <Pressable onPress={cargarMas} className="p-4">
              <Text className="text-center text-sm text-red-700">{error} Toca para reintentar.</Text>
            </Pressable>
          ) : undefined
        }
      />
    </View>
  );
}

function Fila({ reporte }: { reporte: Reporte }) {
  return (
    <Link href={{ pathname: "/reporte/[id]", params: { id: reporte.id } }} asChild>
      <Pressable className="flex-row gap-3 bg-white p-3">
        <Image
          source={{ uri: reporte.fotoUrl }}
          style={{ width: 72, height: 72, borderRadius: 10, backgroundColor: "#E5E7EB" }}
          contentFit="cover"
        />
        <View className="flex-1">
          <View className="flex-row items-center justify-between">
            <CategoriaEtiqueta categoria={reporte.categoria} />
            <Text className="text-xs text-gray-500">{fechaCorta(reporte.creadoEn)}</Text>
          </View>
          <Text className="my-1 text-sm text-gray-700" numberOfLines={2}>
            {reporte.descripcion}
          </Text>
          <View className="flex-row items-center justify-between">
            <EstadoEtiqueta estado={reporte.estado} />
            <Votos votos={reporte.votos} />
          </View>
        </View>
      </Pressable>
    </Link>
  );
}
