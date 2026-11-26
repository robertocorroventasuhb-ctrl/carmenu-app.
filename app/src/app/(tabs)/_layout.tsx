import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";

export default function LayoutPestanas() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#0B7285",
        tabBarInactiveTintColor: "#6B7280",
        headerTitleStyle: { color: "#111827" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Mapa",
          headerShown: false,
          tabBarIcon: ({ color, size }) => <Ionicons name="map-outline" color={color as string} size={size} />,
        }}
      />
      <Tabs.Screen
        name="lista"
        options={{
          title: "Lista",
          headerTitle: "Reportes recientes",
          tabBarIcon: ({ color, size }) => <Ionicons name="list-outline" color={color as string} size={size} />,
        }}
      />
    </Tabs>
  );
}
