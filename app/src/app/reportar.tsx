import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring, ZoomIn } from "react-native-reanimated";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE, type MapPressEvent } from "react-native-maps";
import { Boton } from "@/components/Boton";
import { Tocable, vibrar } from "@/components/Tocable";
import { crearReporte, ErrorApi } from "@/lib/api";
import { dentroDeCarmen, MAX_DESCRIPCION, REGION_CARMEN } from "@/lib/config";
import { ErrorFoto, prepararFoto, subirFoto, type FotoLista } from "@/lib/foto";
import { direccionAproximada, ubicacionActual, type Punto } from "@/lib/ubicacion";
import { textoSobre } from "@/lib/marca";
import { ilustracionCategoria } from "@/lib/categoriaIlustracion";
import { useCategorias } from "@/lib/useCategorias";

const proveedorMapa = Platform.OS === "android" ? PROVIDER_GOOGLE : PROVIDER_DEFAULT;

type EstadoUbicacion = "buscando" | "lista" | "sin_permiso" | "fuera" | "sin_senal";

export default function Reportar() {
  const { categorias, error: errorCategorias } = useCategorias();
  const mapa = useRef<MapView>(null);

  const [foto, setFoto] = useState<FotoLista | null>(null);
  const [procesandoFoto, setProcesandoFoto] = useState(false);
  const [punto, setPunto] = useState<Punto | null>(null);
  const [estadoUbicacion, setEstadoUbicacion] = useState<EstadoUbicacion>("buscando");
  const [direccion, setDireccion] = useState<string | null>(null);
  // Si se llegó desde un botón de categoría del inicio, ya viene elegida.
  const { categoria: categoriaInicial } = useLocalSearchParams<{ categoria?: string }>();
  const [categoriaId, setCategoriaId] = useState<number | null>(Number(categoriaInicial) || null);
  const [descripcion, setDescripcion] = useState("");
  const [enviando, setEnviando] = useState(false);

  // La ubicación se pide al abrir el formulario, que es cuando se necesita.
  useEffect(() => {
    let vivo = true;
    ubicacionActual().then(({ punto: p, permiso }) => {
      if (!vivo) return;
      if (!permiso) return setEstadoUbicacion("sin_permiso");
      if (!p) return setEstadoUbicacion("sin_senal");
      if (!dentroDeCarmen(p.latitude, p.longitude)) return setEstadoUbicacion("fuera");
      setEstadoUbicacion("lista");
      moverPunto(p);
      mapa.current?.animateToRegion({ ...p, latitudeDelta: 0.005, longitudeDelta: 0.005 }, 400);
    });
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function moverPunto(p: Punto) {
    setPunto(p);
    setDireccion(null);
    direccionAproximada(p).then(setDireccion);
  }

  function alTocarMapa(e: MapPressEvent) {
    const p = e.nativeEvent.coordinate;
    if (!dentroDeCarmen(p.latitude, p.longitude)) {
      Alert.alert("Fuera de la zona", "El punto debe estar dentro de Ciudad del Carmen.");
      return;
    }
    moverPunto(p);
  }

  async function usarFoto(resultado: ImagePicker.ImagePickerResult) {
    if (resultado.canceled || !resultado.assets[0]) return;
    setProcesandoFoto(true);
    try {
      setFoto(await prepararFoto(resultado.assets[0]));
    } catch (e) {
      Alert.alert("Foto no válida", e instanceof ErrorFoto ? e.message : "No pudimos procesar la foto. Intenta con otra.");
    } finally {
      setProcesandoFoto(false);
    }
  }

  async function tomarFoto() {
    const permiso = await ImagePicker.requestCameraPermissionsAsync();
    if (!permiso.granted) {
      Alert.alert(
        "Permiso de cámara",
        "Para tomar la foto del problema necesitamos usar la cámara. Puedes activarla en Ajustes o elegir una foto de tu galería.",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Abrir Ajustes", onPress: () => Linking.openSettings() },
        ],
      );
      return;
    }
    usarFoto(await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.8, exif: false }));
  }

  async function elegirFoto() {
    usarFoto(
      await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.8,
        exif: false,
        allowsMultipleSelection: false,
      }),
    );
  }

  async function enviar() {
    if (!foto) return Alert.alert("Falta la foto", "Toma o elige una foto del problema.");
    if (!punto) return Alert.alert("Falta la ubicación", "Toca el mapa para marcar dónde está el problema.");
    if (!categoriaId) return Alert.alert("Falta la categoría", "Elige qué tipo de problema es.");
    const texto = descripcion.trim();
    if (!texto) return Alert.alert("Falta la descripción", "Escribe una descripción corta del problema.");

    setEnviando(true);
    try {
      const fotoClave = await subirFoto(foto);
      const { id, folio } = await crearReporte({
        categoriaId,
        descripcion: texto,
        latitud: Number(punto.latitude.toFixed(6)),
        longitud: Number(punto.longitude.toFixed(6)),
        direccionAproximada: direccion,
        fotoClave,
      });
      vibrar("exito");
      router.replace({ pathname: "/recibido", params: { id, folio: String(folio) } });
    } catch (e) {
      if (e instanceof ErrorApi && e.codigo === "limite_diario") {
        Alert.alert("Límite diario alcanzado", e.message);
      } else {
        Alert.alert("No se pudo enviar", e instanceof Error ? e.message : "Intenta de nuevo.");
      }
    } finally {
      setEnviando(false);
    }
  }

  const avisoUbicacion: Record<EstadoUbicacion, string> = {
    buscando: "Buscando tu ubicación…",
    lista: "Si el punto no está exacto, arrástralo o toca el mapa en el lugar correcto.",
    sin_permiso: "No compartiste tu ubicación. Toca el mapa para marcar dónde está el problema.",
    fuera: "Parece que no estás en Ciudad del Carmen. Toca el mapa para marcar dónde está el problema.",
    sin_senal: "No pudimos obtener tu ubicación. Toca el mapa para marcar dónde está el problema.",
  };

  const pasos = [!!foto, !!punto, !!categoriaId, descripcion.trim().length > 0];
  const completos = pasos.filter(Boolean).length;

  return (
    <KeyboardAvoidingView className="flex-1 bg-gray-50" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Progreso completos={completos} total={pasos.length} />
      <ScrollView className="flex-1" contentContainerClassName="p-4 pb-12" keyboardShouldPersistTaps="handled">
        <Seccion numero={1} titulo="Foto del problema" listo={pasos[0]!} retraso={0}>
          {foto ? (
            <Animated.View entering={ZoomIn.springify().damping(14)} className="mb-3 overflow-hidden rounded-2xl">
              <Image source={{ uri: foto.uri }} style={{ width: "100%", aspectRatio: 4 / 3 }} contentFit="cover" transition={250} />
            </Animated.View>
          ) : (
            <View className="mb-3 items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 py-8">
              <Ionicons name="image-outline" size={40} color="#ADB5BD" />
              <Text className="mt-2 text-sm text-gray-500">Agrega una foto clara del problema</Text>
            </View>
          )}
          {procesandoFoto ? (
            <View className="mb-3 flex-row items-center gap-2">
              <ActivityIndicator color="#5B11A8" />
              <Text className="text-gray-600">Preparando la foto…</Text>
            </View>
          ) : null}
          <View className="flex-row gap-3">
            <Boton
              className="flex-1"
              icono="camera"
              texto={foto ? "Tomar otra" : "Tomar foto"}
              onPress={tomarFoto}
              deshabilitado={procesandoFoto}
            />
            <Boton
              className="flex-1"
              variante="secundario"
              icono="images-outline"
              texto="Galería"
              onPress={elegirFoto}
              deshabilitado={procesandoFoto}
            />
          </View>
        </Seccion>

        <Seccion numero={2} titulo="Ubicación" listo={pasos[1]!} retraso={80}>
          <Text className="mb-3 text-sm text-gray-600">{avisoUbicacion[estadoUbicacion]}</Text>
          <View className="mb-3 h-64 overflow-hidden rounded-2xl">
            <MapView
              ref={mapa}
              provider={proveedorMapa}
              style={{ flex: 1 }}
              initialRegion={REGION_CARMEN}
              onPress={alTocarMapa}
              showsUserLocation={estadoUbicacion === "lista"}
              toolbarEnabled={false}
            >
              {punto ? (
                <Marker
                  coordinate={punto}
                  draggable
                  onDragEnd={(e) => {
                    const p = e.nativeEvent.coordinate;
                    if (dentroDeCarmen(p.latitude, p.longitude)) moverPunto(p);
                    else {
                      Alert.alert("Fuera de la zona", "El punto debe estar dentro de Ciudad del Carmen.");
                      setPunto({ ...punto });
                    }
                  }}
                  pinColor="#E0218A"
                />
              ) : null}
            </MapView>
          </View>
          <View className="flex-row items-center gap-2">
            <Ionicons name="location" size={16} color={punto ? "#5B11A8" : "#ADB5BD"} />
            <Text className="flex-1 text-sm text-gray-600">
              {punto ? (direccion ?? "Dirección aproximada no disponible") : "Aún no hay punto marcado."}
            </Text>
          </View>
        </Seccion>

        <Seccion numero={3} titulo="Tipo de problema" listo={pasos[2]!} retraso={160}>
          {errorCategorias ? <Text className="mb-2 text-sm text-magenta">{errorCategorias}</Text> : null}
          <View className="-mx-1 flex-row flex-wrap">
            {categorias.map((c) => {
              const activo = categoriaId === c.id;
              return (
                <View key={c.id} style={{ width: "33.33%", padding: 4 }}>
                  <Tocable
                    onPress={() => setCategoriaId(c.id)}
                    escala={0.92}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: activo }}
                    accessibilityLabel={c.nombre}
                    className="items-center rounded-2xl p-2"
                    style={{
                      backgroundColor: activo ? c.color : "#FFFFFF",
                      borderWidth: 2,
                      borderColor: activo ? c.color : "#EEE6F5",
                      shadowColor: c.color,
                      shadowOpacity: activo ? 0.35 : 0,
                      shadowRadius: 8,
                      shadowOffset: { width: 0, height: 3 },
                      elevation: activo ? 4 : 0,
                    }}
                  >
                    <View className="h-14 w-14 items-center justify-center rounded-xl" style={{ backgroundColor: activo ? "transparent" : c.color }}>
                      <Image source={ilustracionCategoria(c.nombre)} style={{ width: 52, height: 52 }} contentFit="contain" />
                    </View>
                    <Text
                      className="mt-1 text-center text-xs font-extrabold leading-4"
                      style={{ color: activo ? textoSobre(c.color) : "#1F2937" }}
                      numberOfLines={2}
                    >
                      {c.nombre}
                    </Text>
                  </Tocable>
                </View>
              );
            })}
          </View>
        </Seccion>

        <Seccion numero={4} titulo="Descripción corta" listo={pasos[3]!} retraso={240}>
          <TextInput
            className="min-h-24 rounded-2xl border border-gray-200 bg-gray-50 p-3 text-base text-gray-900"
            placeholder="Ej. Bache grande frente a la tienda, en el carril derecho."
            placeholderTextColor="#9CA3AF"
            multiline
            maxLength={MAX_DESCRIPCION}
            value={descripcion}
            onChangeText={setDescripcion}
            textAlignVertical="top"
          />
          <Text className={`mt-1 text-right text-xs ${descripcion.length > MAX_DESCRIPCION - 20 ? "font-bold text-magenta" : "text-gray-400"}`}>
            {descripcion.length}/{MAX_DESCRIPCION}
          </Text>
        </Seccion>

        <Animated.View entering={FadeInDown.delay(320).springify()}>
          <Boton texto="Enviar reporte" icono="paper-plane" onPress={enviar} cargando={enviando} deshabilitado={procesandoFoto} />
          <View className="mt-3 flex-row items-center justify-center gap-1.5">
            <Ionicons name="shield-checkmark-outline" size={14} color="#868E96" />
            <Text className="text-center text-xs text-gray-500">
              Tu reporte será público. No incluyas rostros, placas ni datos personales.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Barra de avance del formulario, se llena con una animación al completar cada paso. */
function Progreso({ completos, total }: { completos: number; total: number }) {
  const avance = useSharedValue(0);
  useEffect(() => {
    avance.value = withSpring(completos / total, { damping: 18 });
  }, [avance, completos, total]);
  const estilo = useAnimatedStyle(() => ({ width: `${avance.value * 100}%` }));
  return (
    <View className="bg-white px-4 pb-3 pt-1">
      <View className="mb-1.5 flex-row justify-between">
        <Text className="text-xs font-semibold text-gray-500">Tu reporte</Text>
        <Text className="text-xs font-bold text-marca">
          {completos} de {total} pasos
        </Text>
      </View>
      <View className="h-2 overflow-hidden rounded-full bg-gray-100">
        <Animated.View style={[{ height: "100%", borderRadius: 999, overflow: "hidden" }, estilo]}>
          <LinearGradient colors={["#5B11A8", "#E0218A"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
        </Animated.View>
      </View>
    </View>
  );
}

function Seccion({
  numero,
  titulo,
  listo,
  retraso,
  children,
}: {
  numero: number;
  titulo: string;
  listo: boolean;
  retraso: number;
  children: ReactNode;
}) {
  return (
    <Animated.View
      entering={FadeInDown.delay(retraso).springify().damping(16)}
      className="mb-4 rounded-3xl bg-white p-4"
      style={{ shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2 }}
    >
      <View className="mb-3 flex-row items-center gap-3">
        {listo ? (
          <Animated.View entering={ZoomIn.springify()} className="h-8 w-8 items-center justify-center rounded-full bg-magenta">
            <Ionicons name="checkmark" size={20} color="#fff" />
          </Animated.View>
        ) : (
          <LinearGradient
            colors={["#5B11A8", "#5B11A8"]}
            style={{ width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" }}
          >
            <Text className="text-sm font-extrabold text-white">{numero}</Text>
          </LinearGradient>
        )}
        <Text className="text-base font-extrabold text-gray-900">{titulo}</Text>
      </View>
      {children}
    </Animated.View>
  );
}
