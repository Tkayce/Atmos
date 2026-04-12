import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { SafeAreaView, Text, TouchableOpacity, View } from "react-native";
import { s } from "react-native-wind";
import { useAlerts } from "../features/alerts/AlertsProvider";
import { AlertSettings } from "../features/alerts/components/AlertSettings";
import { AlertsList } from "../features/alerts/components/AlertsList";
import { useAtmosTheme } from "../features/theme/ThemeProvider";

type TabType = "alerts" | "settings";

export default function AlertsScreen() {
  const theme = useAtmosTheme();
  const [activeTab, setActiveTab] = useState<TabType>("alerts");
  const { alerts, clearAllAlerts } = useAlerts();

  const unreadCount = alerts.filter(alert => alert.isActive && !alert.isRead).length;

  return (
    <SafeAreaView 
      style={[s`flex-1`, { backgroundColor: theme.colors.background }]}
    >
      {/* Header */}
      <View 
        style={[s`px-4 mt-6 py-3 border-b`, { borderBottomColor: theme.colors.cardBorder }]}
      >
        <View style={[s`flex-row items-center justify-between`]}>
          <View>
            <Text 
              style={[s`text-2xl font-bold`, { color: theme.colors.text }]}
            >
              Alerts
            </Text>
            {unreadCount > 0 && (
              <Text 
                style={[s`text-sm mt-1`, { color: theme.colors.textSecondary }]}
              >
                {unreadCount} unread alert{unreadCount > 1 ? 's' : ''}
              </Text>
            )}
          </View>

          {/* Header Actions */}
          <View style={[s`flex-row items-center`]}>
            {activeTab === "alerts" && alerts.length > 0 && (
              <TouchableOpacity
                onPress={clearAllAlerts}
                style={[s`w-10 h-10 items-center justify-center mr-2`]}
                activeOpacity={0.6}
              >
                <Ionicons 
                  name="trash-outline" 
                  size={20} 
                  color={theme.colors.textSecondary} 
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Tab Selector */}
        <View 
          style={[s`flex-row rounded-lg p-1 mt-4`, { backgroundColor: theme.colors.cardBackground }]}
        >
          <TouchableOpacity
            onPress={() => setActiveTab("alerts")}
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: 6,
              backgroundColor: activeTab === "alerts" 
                ? theme.colors.primary 
                : "transparent"
            }}
            activeOpacity={0.8}
          >
            <Ionicons 
              name="notifications" 
              size={16} 
              color={activeTab === "alerts" ? theme.colors.background : theme.colors.textSecondary} 
            />
            <Text 
              style={{ 
                color: activeTab === "alerts" 
                  ? theme.colors.background 
                  : theme.colors.textSecondary,
                fontSize: 14,
                fontWeight: '500',
                marginLeft: 8
              }}
            >
              Alerts
            </Text>
            {unreadCount > 0 && activeTab !== "alerts" && (
              <View 
                style={[s`w-5 h-5 rounded-full items-center justify-center ml-2`, { backgroundColor: theme.colors.danger }]}
              >
                <Text 
                  style={[s`text-xs font-bold`, { color: theme.colors.background }]}
                >
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab("settings")}
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: 6,
              backgroundColor: activeTab === "settings" 
                ? theme.colors.primary 
                : "transparent"
            }}
            activeOpacity={0.8}
          >
            <Ionicons 
              name="settings" 
              size={16} 
              color={activeTab === "settings" ? theme.colors.background : theme.colors.textSecondary} 
            />
            <Text 
              style={{ 
                color: activeTab === "settings" 
                  ? theme.colors.background 
                  : theme.colors.textSecondary,
                fontSize: 14,
                fontWeight: '500',
                marginLeft: 8
              }}
            >
              Settings
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tab Content */}
      <View style={[s`flex-1`]}>
        {activeTab === "alerts" ? <AlertsList /> : <AlertSettings />}
      </View>
    </SafeAreaView>
  );
}