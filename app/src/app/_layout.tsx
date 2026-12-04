import "../global.css";
import "@/lib/estilos";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Reglas } from "@/components/Reglas";
import { idDispositivo } from "@/lib/dispositivo";
import { aceptarReglas, reglasAceptadas } from "@/lib/reglas";

export default function Layout() {
  // null = todavía no sabemos; false = hay que mostrar las reglas.
  const [aceptadas, setAceptadas] = useState<boolean | null>(null);

  useEffect(() => {
    // Genera el identificador anónimo la primera vez que se abre la app.
    idDispositivo().catch(() => {});
    reglasAceptadas().then(setAceptadas);
  }, []);

  if (aceptadas === null) return <StatusBar style="light" />;
  if (!aceptadas) {
    return (
      <>
        <StatusBar style="light" />
        <Reglas
          onAceptar={async () => {
            await aceptarReglas();
            setAceptadas(true);
          }}
        />
      </>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: "#8E1AAE",
          headerTitleStyle: { color: "#111827", fontWeight: "800" },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: "#FBF7FE" },
          headerBackTitle: "Atrás",
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="reportar" options={{ title: "Reportar problema", presentation: "modal" }} />
        <Stack.Screen name="reporte/[id]" options={{ title: "Detalle del reporte" }} />
        <Stack.Screen name="recibido" options={{ headerShown: false, gestureEnabled: false, animation: "fade" }} />
      </Stack>
    </>
  );
}
