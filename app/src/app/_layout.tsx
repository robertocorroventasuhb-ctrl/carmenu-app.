import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { idDispositivo } from "@/lib/dispositivo";

export default function Layout() {
  useEffect(() => {
    // Genera el identificador anónimo la primera vez que se abre la app.
    idDispositivo().catch(() => {});
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: "#0B7285",
          headerTitleStyle: { color: "#111827" },
          headerBackTitle: "Atrás",
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="reportar" options={{ title: "Reportar problema", presentation: "modal" }} />
        <Stack.Screen name="reporte/[id]" options={{ title: "Detalle del reporte" }} />
      </Stack>
    </>
  );
}
