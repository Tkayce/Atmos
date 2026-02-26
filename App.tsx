import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import React from "react";

import CitiesScreen from "./app/cities";
import DashboardScreen from "./app/index";
import { ThemeProvider, useAtmosTheme } from "./features/theme/ThemeProvider";
import { WeatherProvider } from "./features/weather/WeatherProvider";

export type RootTabParamList = {
  Dashboard: undefined;
  Cities: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

function AppContent() {
  const theme = useAtmosTheme();
  const isDark = theme.mode === "dark";

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarStyle: {
              backgroundColor: isDark ? "#020617" : "#f8fafc",
              borderTopColor: isDark ? "#1f2937" : "#e2e8f0",
            },
            tabBarActiveTintColor: isDark ? "#38bdf8" : "#0ea5e9",
            tabBarInactiveTintColor: isDark ? "#9ca3af" : "#64748b",
            tabBarIcon: ({ color, size }) => {
              const name =
                route.name === "Dashboard" ? "partly-sunny-outline" : "location-outline";
              return <Ionicons name={name as any} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen name="Dashboard" component={DashboardScreen} />
          <Tab.Screen name="Cities" component={CitiesScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <WeatherProvider>
        <AppContent />
      </WeatherProvider>
    </ThemeProvider>
  );
}
