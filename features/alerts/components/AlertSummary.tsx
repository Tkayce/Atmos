import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { s } from "react-native-wind";
import { GlassCard } from "../../../components/GlassCard";
import { useAtmosTheme } from "../../theme/ThemeProvider";
import { useAlerts } from "../AlertsProvider";
import { Alert, AlertSeverity } from "../types";

interface AlertSummaryProps {
  onViewAllPress?: () => void;
  maxAlertsToShow?: number;
}

export function AlertSummary({ onViewAllPress, maxAlertsToShow = 2 }: AlertSummaryProps) {
  const theme = useAtmosTheme();
  const { alerts } = useAlerts();

  // Filter to active, unread alerts
  const activeAlerts = alerts
    .filter(alert => alert.isActive && !alert.isRead)
    .sort((a, b) => {
      // Sort by severity first, then by timestamp
      const severityOrder: { [K in AlertSeverity]: number } = {
        SEVERE: 4,
        HIGH: 3,
        MODERATE: 2,
        LOW: 1,
      };
      
      const severityDiff = severityOrder[b.severity] - severityOrder[a.severity];
      if (severityDiff !== 0) return severityDiff;
      
      return b.timestamp - a.timestamp;
    });

  if (activeAlerts.length === 0) {
    return null;
  }

  const alertsToShow = activeAlerts.slice(0, maxAlertsToShow);
  const remainingCount = activeAlerts.length - alertsToShow.length;

  const getSeverityColor = (severity: AlertSeverity) => {
    switch (severity) {
      case 'SEVERE':
        return theme.colors.danger;
      case 'HIGH':
        return theme.colors.danger;
      case 'MODERATE':
        return theme.colors.primary;
      case 'LOW':
        return theme.colors.accent;
      default:
        return theme.colors.accent;
    }
  };

  const formatTimeAgo = (timestamp: number) => {
    const diffMinutes = Math.floor((Date.now() - timestamp) / (1000 * 60));
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return 'Earlier';
  };

  return (
    <TouchableOpacity onPress={onViewAllPress} activeOpacity={0.8}>
      <GlassCard>
        <View style={[s`flex-row items-center justify-between mb-3`]}>
          <View style={[s`flex-row items-center`]}>
            <Ionicons 
              name="warning" 
              size={20} 
              color={getSeverityColor(alertsToShow[0].severity)} 
            />
            <Text 
              style={[s`text-lg font-semibold ml-2`, { color: theme.colors.text }]}
            >
              Weather Alerts
            </Text>
          </View>
          
          {activeAlerts.length > 0 && (
            <View 
              style={[s`w-6 h-6 rounded-xl items-center justify-center`, { backgroundColor: theme.colors.primary }]}
            >
              <Text 
                style={[s`text-xs font-bold`, { color: theme.colors.background }]}
              >
                {activeAlerts.length}
              </Text>
            </View>
          )}
        </View>

        {alertsToShow.map((alert, index) => (
          <AlertSummaryItem 
            key={alert.id} 
            alert={alert} 
            isLast={index === alertsToShow.length - 1 && remainingCount === 0}
          />
        ))}

        {remainingCount > 0 && (
          <View style={[s`flex-row items-center justify-center pt-3`]}>
            <Text 
              style={[s`text-sm font-medium`, { color: theme.colors.primary }]}
            >
              + {remainingCount} more alert{remainingCount > 1 ? 's' : ''}
            </Text>
            <Ionicons 
              name="chevron-forward" 
              size={16} 
              color={theme.colors.primary} 
              style={[s`ml-1`]}
            />
          </View>
        )}
      </GlassCard>
    </TouchableOpacity>
  );
}

interface AlertSummaryItemProps {
  alert: Alert;
  isLast: boolean;
}

function AlertSummaryItem({ alert, isLast }: AlertSummaryItemProps) {
  const theme = useAtmosTheme();

  const getSeverityColor = (severity: AlertSeverity) => {
    switch (severity) {
      case 'SEVERE':
        return theme.colors.danger;
      case 'HIGH':
        return theme.colors.danger;
      case 'MODERATE':
        return theme.colors.primary;
      case 'LOW':
        return theme.colors.accent;
      default:
        return theme.colors.accent;
    }
  };

  const formatTimeAgo = (timestamp: number) => {
    const diffMinutes = Math.floor((Date.now() - timestamp) / (1000 * 60));
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return 'Earlier';
  };

  return (
    <View style={[s`flex-row items-start ${!isLast ? 'mb-3' : ''}`]}>
      {/* Severity Indicator */}
      <View 
        style={[s`w-3 h-3 rounded-full mt-1 mr-3`, { backgroundColor: getSeverityColor(alert.severity) }]}
      />

      {/* Alert Content */}
      <View style={[s`flex-1`]}>
        <Text 
          style={[s`text-base font-medium mb-1`, { color: theme.colors.text, lineHeight: 20 }]}
          numberOfLines={1}
        >
          {alert.title}
        </Text>
        
        <Text 
          style={[s`text-sm mb-1`, { color: theme.colors.textSecondary, lineHeight: 20 }]}
          numberOfLines={2}
        >
          {alert.message}
        </Text>

        <View style={[s`flex-row items-center`]}>
          {alert.location.cityName && (
            <Text 
              style={[s`text-xs mr-2`, { color: theme.colors.textTertiary }]}
            >
              {alert.location.cityName}
            </Text>
          )}
          
          <Text 
            style={[s`text-xs`, { color: theme.colors.textTertiary }]}
          >
            {formatTimeAgo(alert.timestamp)}
          </Text>
        </View>
      </View>
    </View>
  );
}