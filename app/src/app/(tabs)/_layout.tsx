import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { View } from "react-native";
import { vibrar } from "@/components/Tocable";
import { C } from "@/lib/marca";

type Icono = ComponentProps<typeof Ionicons>["name"];

/** Ícono de pestaña con una "pastilla" amarilla detrás cuando está activa. */
function icono(activo: Icono, inactivo: Icono) {
  return ({ color, focused }: { color: unknown; focused: boolean }) => (
    <View
      style={{
        paddingHorizontal: 16,
        paddingVertical: 4,
        borderRadius: 999,
        backgroundColor: focused ? "rgba(255,214,10,0.18)" : "transparent",
      }}
    >
      <Ionicons name={focused ? activo : inactivo} color={color as string} size={23} />
    </View>
  );
}

export default function LayoutPestanas() {
  return (
    <Tabs
      screenListeners={{ tabPress: () => vibrar("ligera") }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.amarillo,
        tabBarInactiveTintColor: "rgba(255,255,255,0.65)",
        tabBarLabelStyle: { fontWeight: "800", fontSize: 12 },
        tabBarStyle: {
          backgroundColor: C.moradoProfundo,
          borderTopWidth: 0,
          height: 64,
          paddingTop: 6,
          elevation: 12,
          shadowColor: "#000",
          shadowOpacity: 0.2,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -2 },
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Inicio", tabBarIcon: icono("home", "home-outline") }} />
      <Tabs.Screen name="mapa" options={{ title: "Mapa", tabBarIcon: icono("map", "map-outline") }} />
      <Tabs.Screen name="lista" options={{ title: "Reportes", tabBarIcon: icono("list", "list-outline") }} />
    </Tabs>
  );
}
