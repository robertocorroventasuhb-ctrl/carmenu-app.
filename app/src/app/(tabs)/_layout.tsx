import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import { vibrar } from "@/components/Tocable";

export default function LayoutPestanas() {
  return (
    <Tabs
      screenListeners={{ tabPress: () => vibrar("ligera") }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#0B7285",
        tabBarInactiveTintColor: "#9CA3AF",
        tabBarLabelStyle: { fontWeight: "700", fontSize: 12 },
        tabBarStyle: {
          borderTopWidth: 0,
          elevation: 12,
          shadowColor: "#000",
          shadowOpacity: 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -2 },
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Mapa",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "map" : "map-outline"} color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="lista"
        options={{
          title: "Lista",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "list-circle" : "list-circle-outline"} color={color as string} size={size + 2} />
          ),
        }}
      />
    </Tabs>
  );
}
