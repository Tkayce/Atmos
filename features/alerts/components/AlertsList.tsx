import React, { useState } from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { s } from "react-native-wind";
import { useAtmosTheme } from "../../theme/ThemeProvider";
import { useAlerts } from "../AlertsProvider";
import { Alert } from "../types";
import { AlertCard } from "./AlertCard";

interface AlertsListProps {
  showOnlyActive?: boolean;
  showOnlyUnread?: boolean;
  maxItems?: number;
}

export function AlertsList({ 
  showOnlyActive = true, 
  showOnlyUnread = false,
  maxItems 
}: AlertsListProps) {
  const theme = useAtmosTheme();
  const { alerts, markAsRead, dismissAlert, isLoading } = useAlerts();
  const [refreshing, setRefreshing] = useState(false);

  // Filter alerts based on props
  const filteredAlerts = alerts
    .filter(alert => !showOnlyActive || alert.isActive)
    .filter(alert => !showOnlyUnread || !alert.isRead)
    .sort((a, b) => b.timestamp - a.timestamp) // Most recent first
    .slice(0, maxItems);

  const handleAlertPress = (alert: Alert) => {
    // Mark as read when pressed
    if (!alert.isRead) {
      markAsRead(alert.id);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // In a real implementation, you might want to trigger a weather refresh here
    setTimeout(() => setRefreshing(false), 1000);
  };

  if (isLoading) {
    return (
      <View style={[s`flex-1 items-center justify-center p-8`]}>
        <Text 
          style={[s`text-base`, { color: theme.colors.textSecondary }]}
        >
          Loading alerts...
        </Text>
      </View>
    );
  }

  if (filteredAlerts.length === 0) {
    return (
      <View style={[s`flex-1 items-center justify-center p-8`]}>
        <Text 
          style={[s`text-lg font-medium mb-2 text-center`, { color: theme.colors.text }]}
        >
          No alerts
        </Text>
        <Text 
          style={[s`text-base text-center`, { color: theme.colors.textSecondary }]}
        >
          {showOnlyUnread 
            ? "All alerts have been read" 
            : "All clear! No weather alerts at this time."
          }
        </Text>
      </View>
    );
  }

  const renderAlert = ({ item: alert, index }: { item: Alert; index: number }) => (
    <View style={[s`${index < filteredAlerts.length - 1 ? 'mb-3' : ''}`]}>
      <AlertCard
        alert={alert}
        onPress={handleAlertPress}
        onDismiss={dismissAlert}
      />
    </View>
  );

  const keyExtractor = (alert: Alert) => alert.id;

  return (
    <FlatList
      data={filteredAlerts}
      renderItem={renderAlert}
      keyExtractor={keyExtractor}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={theme.colors.primary}
          colors={[theme.colors.primary]}
        />
      }
      contentContainerStyle={{
        padding: 16,
        flexGrow: 1,
      }}
    />
  );
}