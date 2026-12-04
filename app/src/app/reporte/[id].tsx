import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Modal, Platform, ScrollView, Text, TextInput, View } from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE } from "react-native-maps";
import Animated, {
  FadeIn,
  FadeInDown,
  SlideInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from "react-native-reanimated";
import { Boton } from "@/components/Boton";
import { IconoCategoria } from "@/components/CategoriaEtiqueta";
import { EstadoEtiqueta } from "@/components/EstadoEtiqueta";
import { SinConexion } from "@/components/SinConexion";
import { Tocable, vibrar } from "@/components/Tocable";
import { enviarAviso, obtenerReporte, votar } from "@/lib/api";
import { fecha, folio } from "@/lib/formato";
import type { Reporte } from "@/lib/tipos";

const proveedorMapa = Platform.OS === "android" ? PROVIDER_GOOGLE : PROVIDER_DEFAULT;

const MOTIVOS = [
  "Muestra rostros, placas o datos personales",
  "Es ofensivo, violento o de mal gusto",
  "Es falso o spam",
  "Otro motivo",
];

export default function DetalleReporte() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [reporte, setReporte] = useState<Reporte | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [avisoAbierto, setAvisoAbierto] = useState(false);
  const [votando, setVotando] = useState(false);

  // Animación "pop" del contador al votar.
  const pop = useSharedValue(1);
  const estiloPop = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  async function alVotar() {
    if (!reporte || reporte.yaVoto) return;
    setVotando(true);
    try {
      const r = await votar(reporte.id);
      setReporte({ ...reporte, votos: r.votos, yaVoto: true });
      vibrar("exito");
      pop.value = withSequence(withSpring(1.5, { damping: 5, stiffness: 300 }), withSpring(1, { damping: 8 }));
    } catch (e) {
      Alert.alert("No se pudo registrar tu voto", (e as Error).message);
    } finally {
      setVotando(false);
    }
  }

  const [intento, setIntento] = useState(0);
  useEffect(() => {
    if (!id) return;
    setError(null);
    obtenerReporte(id)
      .then(setReporte)
      .catch((e: Error) => setError(e.message));
  }, [id, intento]);

  if (error) {
    return (
      <View className="flex-1 justify-center bg-gray-50">
        <SinConexion mensaje={error} onReintentar={() => setIntento((n) => n + 1)} />
      </View>
    );
  }
  if (!reporte) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#5B11A8" />
      </View>
    );
  }

  const coordenada = { latitude: Number(reporte.latitud), longitude: Number(reporte.longitud) };

  return (
    <ScrollView className="flex-1 bg-gray-50" contentContainerClassName="pb-12">
      {/* Foto con degradado y categoría encima */}
      <Animated.View entering={FadeIn.duration(400)}>
        <Image
          source={{ uri: reporte.fotoUrl }}
          style={{ width: "100%", aspectRatio: 4 / 3, backgroundColor: "#E5E7EB" }}
          contentFit="cover"
          transition={300}
          accessibilityLabel={`Foto del reporte: ${reporte.categoria.nombre}`}
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.65)"]}
          style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120 }}
        />
        <View className="absolute bottom-4 left-4 right-4 flex-row items-center gap-3">
          <IconoCategoria categoria={reporte.categoria} tam={40} />
          <View className="flex-1">
            <Text className="text-xl font-extrabold text-white">{reporte.categoria.nombre}</Text>
            <Text className="text-xs text-white/80">{fecha(reporte.creadoEn)}</Text>
          </View>
        </View>
      </Animated.View>

      <View className="-mt-3 rounded-t-3xl bg-gray-50 px-4 pt-5">
        <Animated.View entering={FadeInDown.delay(100).springify()} className="mb-4 flex-row items-center justify-between">
          <EstadoEtiqueta estado={reporte.estado} />
          <Text className="text-sm font-extrabold text-gray-500">Folio {folio(reporte.folio)}</Text>
        </Animated.View>

        {/* Text muestra el contenido tal cual, sin interpretar HTML ni código. */}
        <Animated.View entering={FadeInDown.delay(160).springify()} className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
          <Text className="text-base leading-6 text-gray-900">{reporte.descripcion}</Text>
        </Animated.View>

        {/* Voto */}
        <Animated.View entering={FadeInDown.delay(220).springify()}>
          <Tocable
            onPress={alVotar}
            disabled={reporte.yaVoto || votando}
            escala={0.93}
            vibracion="ninguna"
            accessibilityRole="button"
            accessibilityState={{ selected: !!reporte.yaVoto }}
            className="mb-5 overflow-hidden rounded-2xl"
            style={{ shadowColor: "#5B11A8", shadowOpacity: 0.25, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}
          >
            <LinearGradient
              colors={reporte.yaVoto ? ["#F8E8FF", "#F0D2FF"] : ["#5B11A8", "#5B11A8"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ flexDirection: "row", alignItems: "center", padding: 16, gap: 12 }}
            >
              {votando ? (
                <ActivityIndicator color={reporte.yaVoto ? "#5B11A8" : "#fff"} />
              ) : (
                <Ionicons
                  name={reporte.yaVoto ? "checkmark-circle" : "arrow-up-circle"}
                  size={34}
                  color={reporte.yaVoto ? "#5B11A8" : "#fff"}
                />
              )}
              <View className="flex-1">
                <Text className={`text-base font-extrabold ${reporte.yaVoto ? "text-marca" : "text-white"}`}>
                  {reporte.yaVoto ? "¡Gracias por tu voto!" : "Yo también lo veo"}
                </Text>
                <Text className={`text-xs ${reporte.yaVoto ? "text-marca-oscuro" : "text-white/85"}`}>
                  {reporte.yaVoto ? "Ya votaste por este reporte" : "Vota para subir su prioridad"}
                </Text>
              </View>
              <Animated.View style={estiloPop} className="items-center">
                <Text className={`text-2xl font-extrabold ${reporte.yaVoto ? "text-marca" : "text-white"}`}>{reporte.votos}</Text>
                <Text className={`text-[10px] font-semibold ${reporte.yaVoto ? "text-marca" : "text-white/85"}`}>votos</Text>
              </Animated.View>
            </LinearGradient>
          </Tocable>
        </Animated.View>

        {/* Ubicación */}
        <Animated.View entering={FadeInDown.delay(280).springify()} className="mb-6 overflow-hidden rounded-2xl bg-white shadow-sm">
          <View className="flex-row items-center gap-2 p-4">
            <Ionicons name="location" size={20} color="#5B11A8" />
            <Text className="flex-1 text-sm font-medium text-gray-800">
              {reporte.direccionAproximada ?? "Dirección aproximada no disponible"}
            </Text>
            <Text className="text-xs text-gray-400">±30 m</Text>
          </View>
          <View className="h-44">
            <MapView
              provider={proveedorMapa}
              style={{ flex: 1 }}
              initialRegion={{ ...coordenada, latitudeDelta: 0.006, longitudeDelta: 0.006 }}
              scrollEnabled={false}
              zoomEnabled={false}
              rotateEnabled={false}
              pitchEnabled={false}
              toolbarEnabled={false}
              liteMode
            >
              <Marker coordinate={coordenada} pinColor={reporte.categoria.color} />
            </MapView>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(340).springify()}>
          <Boton variante="peligro" icono="flag-outline" texto="Reportar contenido inapropiado" onPress={() => setAvisoAbierto(true)} />
        </Animated.View>
      </View>

      <AvisoContenido reporteId={reporte.id} visible={avisoAbierto} onCerrar={() => setAvisoAbierto(false)} />
    </ScrollView>
  );
}

function AvisoContenido({ reporteId, visible, onCerrar }: { reporteId: string; visible: boolean; onCerrar: () => void }) {
  const [motivo, setMotivo] = useState<string | null>(null);
  const [detalle, setDetalle] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (!motivo) return Alert.alert("Elige un motivo", "Cuéntanos por qué este reporte es inapropiado.");
    setEnviando(true);
    try {
      const texto = detalle.trim() ? `${motivo}: ${detalle.trim()}` : motivo;
      const r = await enviarAviso(reporteId, texto.slice(0, 500));
      onCerrar();
      setMotivo(null);
      setDetalle("");
      vibrar("exito");
      Alert.alert(
        "Gracias por avisarnos",
        r.yaAvisaste
          ? "Ya habías avisado sobre este reporte. Lo revisaremos."
          : "Lo revisaremos. Si varias personas avisan, el reporte se oculta hasta que lo revisemos.",
      );
    } catch (e) {
      Alert.alert("No se pudo enviar", (e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onCerrar}>
      <View className="flex-1 justify-end bg-black/50">
        <Animated.View entering={SlideInDown.springify().damping(18)} className="rounded-t-3xl bg-white p-5 pb-10">
          <View className="mb-4 h-1.5 w-12 self-center rounded-full bg-gray-300" />
          <View className="mb-1 flex-row items-center gap-2">
            <Ionicons name="flag" size={20} color="#E0218A" />
            <Text className="text-lg font-extrabold text-gray-900">Reportar contenido inapropiado</Text>
          </View>
          <Text className="mb-4 text-sm text-gray-600">Lo revisa una persona del equipo. Si 3 teléfonos avisan, se oculta mientras tanto.</Text>
          {MOTIVOS.map((m) => {
            const activo = motivo === m;
            return (
              <Tocable
                key={m}
                onPress={() => setMotivo(m)}
                escala={0.97}
                className={`mb-2 flex-row items-center gap-3 rounded-2xl border-2 p-3.5 ${
                  activo ? "border-marca bg-marca-claro" : "border-gray-100 bg-gray-50"
                }`}
              >
                <Ionicons name={activo ? "radio-button-on" : "radio-button-off"} size={20} color={activo ? "#5B11A8" : "#9CA3AF"} />
                <Text className={`flex-1 text-sm ${activo ? "font-bold text-marca-oscuro" : "text-gray-800"}`}>{m}</Text>
              </Tocable>
            );
          })}
          <TextInput
            className="mb-4 mt-2 min-h-16 rounded-2xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-900"
            placeholder="Detalles (opcional)"
            placeholderTextColor="#9CA3AF"
            multiline
            maxLength={300}
            value={detalle}
            onChangeText={setDetalle}
            textAlignVertical="top"
          />
          <Boton texto="Enviar aviso" icono="send" onPress={enviar} cargando={enviando} />
          <Boton variante="secundario" texto="Cancelar" onPress={onCerrar} className="mt-2" />
        </Animated.View>
      </View>
    </Modal>
  );
}
