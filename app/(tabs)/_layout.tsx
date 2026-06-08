import { HapticTab } from "@/components/HapticTab";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform, StyleSheet, View } from "react-native";
import { BRAND } from "@/constants/shiftColors";

// expo-blur's native module isn't available in Expo Go, so only require it
// when we're running in a real dev/standalone build.
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
// eslint-disable-next-line @typescript-eslint/no-var-requires
const BlurView = !isExpoGo ? require("expo-blur").BlurView : null;

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: BRAND.accent,
        tabBarInactiveTintColor: "#94a3b8",
        tabBarStyle: {
          position: "absolute",
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
          height: 70 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom,
        },
        tabBarBackground: () => {
          // Fallback when running in Expo Go (no BlurView native module)
          if (!BlurView) {
            return (
              <View
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundColor: "rgba(255,255,255,0.95)", borderTopWidth: 1, borderTopColor: "#e2e8f0" },
                ]}
              />
            );
          }
          return Platform.OS === "ios" ? (
            <BlurView
              tint="systemChromeMaterial"
              intensity={80}
              style={StyleSheet.absoluteFill}
            />
          ) : (
            <BlurView
              tint="light"
              intensity={90}
              style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(255,255,255,0.85)" }]}
            />
          );
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 4,
        },
        tabBarButton: HapticTab,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "My Shifts",
          headerShown: true,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="team"
        options={{
          title: "Team",
          headerShown: true,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="rota"
        options={{
          title: "Rota",
          headerShown: true,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: "Alerts",
          headerShown: true,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="notifications-outline" size={size} color={color} />
          ),
          tabBarBadge: 2,
          tabBarBadgeStyle: { backgroundColor: "#E53935", fontSize: 9 },
        }}
      />
    </Tabs>
  );
}
