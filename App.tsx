import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { Text, View } from "react-native";

import AlertsScreen from "./app/alerts";
import CitiesScreen from "./app/cities";
import DashboardScreen from "./app/index";
import { AlertsProvider, useAlerts } from "./features/alerts/AlertsProvider";
import { ThemeProvider, useAtmosTheme } from "./features/theme/ThemeProvider";
import { WeatherProvider } from "./features/weather/WeatherProvider";

export type RootTabParamList = {
  Dashboard: undefined;
  Cities: undefined;
  Alerts: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

function AppContent() {
  const theme = useAtmosTheme();
  const { alerts } = useAlerts();
  const isDark = theme.mode === "dark";

  // Calculate unread alerts count
  const unreadAlertsCount = alerts.filter(alert => alert.isActive && !alert.isRead).length;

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
            tabBarIcon: ({ color, size, focused }) => {
              let name: keyof typeof Ionicons.glyphMap;
              if (route.name === "Dashboard") {
                name = "partly-sunny-outline";
              } else if (route.name === "Cities") {
                name = "location-outline";
              } else {
                name = "notifications-outline";
              }

              // Show badge for alerts tab if there are unread alerts
              if (route.name === "Alerts" && unreadAlertsCount > 0) {
                return (
                  <View style={{ position: 'relative' }}>
                    <Ionicons name={name} size={size} color={color} />
                    <View 
                      style={{
                        position: 'absolute',
                        right: -8,
                        top: -4,
                        backgroundColor: '#ef4444',
                        borderRadius: 10,
                        minWidth: 18,
                        height: 18,
                        justifyContent: 'center',
                        alignItems: 'center',
                        paddingHorizontal: 4,
                      }}
                    >
                      <Text 
                        style={{ 
                          color: 'white', 
                          fontSize: 11, 
                          fontWeight: 'bold',
                          textAlign: 'center',
                        }}
                      >
                        {unreadAlertsCount > 9 ? '9+' : unreadAlertsCount}
                      </Text>
                    </View>
                  </View>
                );
              }
              
              return <Ionicons name={name} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen name="Dashboard" component={DashboardScreen} />
          <Tab.Screen name="Cities" component={CitiesScreen} />
          <Tab.Screen name="Alerts" component={AlertsScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <WeatherProvider>
        <AlertsProvider>
          <AppContent />
        </AlertsProvider>
      </WeatherProvider>
    </ThemeProvider>
  );
}
