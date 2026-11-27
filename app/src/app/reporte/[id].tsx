import Ionicons from "@expo/vector-icons/Ionicons";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE } from "react-native-maps";
import { Boton } from "@/components/Boton";
import { CategoriaEtiqueta } from "@/components/CategoriaEtiqueta";
import { EstadoEtiqueta } from "@/components/EstadoEtiqueta";
import { enviarAviso, obtenerReporte, votar } from "@/lib/api";
import { fecha } from "@/lib/formato";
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

  async function alVotar() {
    if (!reporte || reporte.yaVoto) return;
    setVotando(true);
    try {
      const r = await votar(reporte.id);
      setReporte({ ...reporte, votos: r.votos, yaVoto: true });
    } catch (e) {
      Alert.alert("No se pudo registrar tu voto", (e as Error).message);
    } finally {
      setVotando(false);
    }
  }

  useEffect(() => {
    if (!id) return;
    obtenerReporte(id)
      .then(setReporte)
      .catch((e: Error) => setError(e.message));
  }, [id]);

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-white p-6">
        <Text className="text-center text-gray-700">{error}</Text>
      </View>
    );
  }
  if (!reporte) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator color="#0B7285" />
      </View>
    );
  }

  const coordenada = { latitude: Number(reporte.latitud), longitude: Number(reporte.longitud) };

  return (
    <ScrollView className="flex-1 bg-white" contentContainerClassName="pb-10">
      <Image
        source={{ uri: reporte.fotoUrl }}
        style={{ width: "100%", aspectRatio: 4 / 3, backgroundColor: "#E5E7EB" }}
        contentFit="cover"
        accessibilityLabel={`Foto del reporte: ${reporte.categoria.nombre}`}
      />
      <View className="p-4">
        <View className="mb-3 flex-row items-center justify-between">
          <CategoriaEtiqueta categoria={reporte.categoria} />
          <EstadoEtiqueta estado={reporte.estado} />
        </View>

        {/* Text muestra el contenido tal cual, sin interpretar HTML ni código. */}
        <Text className="mb-4 text-base leading-6 text-gray-900">{reporte.descripcion}</Text>

        <Pressable
          onPress={alVotar}
          disabled={reporte.yaVoto || votando}
          accessibilityRole="button"
          accessibilityState={{ selected: !!reporte.yaVoto }}
          className={`mb-5 flex-row items-center justify-between rounded-xl border px-4 py-3 ${
            reporte.yaVoto ? "border-marca bg-marca-claro" : "border-marca bg-white"
          }`}
        >
          <View className="flex-1 flex-row items-center gap-3">
            {votando ? (
              <ActivityIndicator color="#0B7285" />
            ) : (
              <Ionicons name={reporte.yaVoto ? "arrow-up-circle" : "arrow-up-circle-outline"} size={28} color="#0B7285" />
            )}
            <View className="flex-1">
              <Text className="text-base font-semibold text-marca">
                {reporte.yaVoto ? "Ya votaste por este reporte" : "Yo también lo veo"}
              </Text>
              <Text className="text-xs text-gray-600">Vota para subir su prioridad</Text>
            </View>
          </View>
          <Text className="text-xl font-bold text-marca">{reporte.votos}</Text>
        </Pressable>

        <Text className="text-xs font-semibold uppercase text-gray-500">Fecha</Text>
        <Text className="mb-4 text-sm text-gray-800">{fecha(reporte.creadoEn)}</Text>

        <Text className="text-xs font-semibold uppercase text-gray-500">Ubicación</Text>
        <Text className="mb-2 text-sm text-gray-800">
          {reporte.direccionAproximada ?? "Dirección aproximada no disponible"}
        </Text>
        <View className="mb-6 h-44 overflow-hidden rounded-xl border border-gray-200">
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

        <Boton variante="peligro" texto="Reportar contenido inapropiado" onPress={() => setAvisoAbierto(true)} />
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
      await enviarAviso(reporteId, texto.slice(0, 500));
      onCerrar();
      setMotivo(null);
      setDetalle("");
      Alert.alert("Gracias por avisarnos", "Revisaremos este reporte.");
    } catch (e) {
      Alert.alert("No se pudo enviar", (e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onCerrar}>
      <View className="flex-1 justify-end bg-black/40">
        <View className="rounded-t-3xl bg-white p-5 pb-10">
          <Text className="mb-1 text-lg font-bold text-gray-900">Reportar contenido inapropiado</Text>
          <Text className="mb-4 text-sm text-gray-600">Revisaremos el reporte a mano.</Text>
          {MOTIVOS.map((m) => (
            <Pressable
              key={m}
              onPress={() => setMotivo(m)}
              className={`mb-2 rounded-xl border p-3 ${motivo === m ? "border-marca bg-marca-claro" : "border-gray-200"}`}
            >
              <Text className="text-sm text-gray-900">{m}</Text>
            </Pressable>
          ))}
          <TextInput
            className="mb-4 mt-2 min-h-16 rounded-xl border border-gray-300 p-3 text-sm text-gray-900"
            placeholder="Detalles (opcional)"
            placeholderTextColor="#9CA3AF"
            multiline
            maxLength={300}
            value={detalle}
            onChangeText={setDetalle}
            textAlignVertical="top"
          />
          <Boton texto="Enviar aviso" onPress={enviar} cargando={enviando} />
          <Boton variante="secundario" texto="Cancelar" onPress={onCerrar} className="mt-2" />
        </View>
      </View>
    </Modal>
  );
}
