import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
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
import { Chip } from "@/components/Chip";
import { crearReporte, ErrorApi } from "@/lib/api";
import { dentroDeCarmen, MAX_DESCRIPCION, REGION_CARMEN } from "@/lib/config";
import { ErrorFoto, prepararFoto, subirFoto, type FotoLista } from "@/lib/foto";
import { direccionAproximada, ubicacionActual, type Punto } from "@/lib/ubicacion";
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
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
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
      const { id } = await crearReporte({
        categoriaId,
        descripcion: texto,
        latitud: Number(punto.latitude.toFixed(6)),
        longitud: Number(punto.longitude.toFixed(6)),
        direccionAproximada: direccion,
        fotoClave,
      });
      Alert.alert("¡Reporte enviado!", "Gracias por ayudar a mejorar Ciudad del Carmen.");
      router.replace({ pathname: "/reporte/[id]", params: { id } });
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

  return (
    <KeyboardAvoidingView className="flex-1 bg-white" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView className="flex-1" contentContainerClassName="p-4 pb-10" keyboardShouldPersistTaps="handled">
        {/* 1. Foto */}
        <Text className="mb-2 text-base font-bold text-gray-900">1. Foto del problema</Text>
        {foto ? (
          <View className="mb-2 overflow-hidden rounded-xl">
            <Image source={{ uri: foto.uri }} style={{ width: "100%", aspectRatio: 4 / 3 }} contentFit="cover" />
          </View>
        ) : null}
        {procesandoFoto ? (
          <View className="mb-2 flex-row items-center gap-2">
            <ActivityIndicator color="#0B7285" />
            <Text className="text-gray-600">Preparando la foto…</Text>
          </View>
        ) : null}
        <View className="mb-6 flex-row gap-3">
          <Boton
            className="flex-1"
            texto={foto ? "Tomar otra" : "Tomar foto"}
            onPress={tomarFoto}
            deshabilitado={procesandoFoto}
          />
          <Boton
            className="flex-1"
            variante="secundario"
            texto="Elegir de galería"
            onPress={elegirFoto}
            deshabilitado={procesandoFoto}
          />
        </View>

        {/* 2. Ubicación */}
        <Text className="mb-2 text-base font-bold text-gray-900">2. Ubicación</Text>
        <Text className="mb-2 text-sm text-gray-600">{avisoUbicacion[estadoUbicacion]}</Text>
        <View className="mb-2 h-64 overflow-hidden rounded-xl border border-gray-200">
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
                pinColor="#0B7285"
              />
            ) : null}
          </MapView>
        </View>
        <Text className="mb-6 text-sm text-gray-500">
          {punto ? (direccion ?? "Dirección aproximada no disponible") : "Aún no hay punto marcado."}
        </Text>

        {/* 3. Categoría */}
        <Text className="mb-2 text-base font-bold text-gray-900">3. Tipo de problema</Text>
        {errorCategorias ? <Text className="mb-2 text-sm text-red-700">{errorCategorias}</Text> : null}
        <View className="mb-6 flex-row flex-wrap gap-y-2">
          {categorias.map((c) => (
            <Chip
              key={c.id}
              etiqueta={c.nombre}
              color={c.color}
              activo={categoriaId === c.id}
              onPress={() => setCategoriaId(c.id)}
            />
          ))}
        </View>

        {/* 4. Descripción */}
        <Text className="mb-2 text-base font-bold text-gray-900">4. Descripción corta</Text>
        <TextInput
          className="min-h-24 rounded-xl border border-gray-300 p-3 text-base text-gray-900"
          placeholder="Ej. Bache grande frente a la tienda, en el carril derecho."
          placeholderTextColor="#9CA3AF"
          multiline
          maxLength={MAX_DESCRIPCION}
          value={descripcion}
          onChangeText={setDescripcion}
          textAlignVertical="top"
        />
        <Text className="mb-6 mt-1 text-right text-xs text-gray-500">
          {descripcion.length}/{MAX_DESCRIPCION}
        </Text>

        <Boton texto="Enviar reporte" onPress={enviar} cargando={enviando} deshabilitado={procesandoFoto} />
        <Text className="mt-3 text-center text-xs text-gray-500">
          Tu reporte será público. No incluyas rostros, placas ni datos personales.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
