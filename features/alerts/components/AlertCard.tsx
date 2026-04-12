import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { s } from "react-native-wind";
import { GlassCard } from "../../../components/GlassCard";
import { useAtmosTheme } from "../../theme/ThemeProvider";
import { Alert, AlertSeverity, AlertType } from "../types";

interface AlertCardProps {
  alert: Alert;
  onPress?: (alert: Alert) => void;
  onDismiss?: (alertId: string) => void;
  showDismiss?: boolean;
}

export function AlertCard({ alert, onPress, onDismiss, showDismiss = true }: AlertCardProps) {
  const theme = useAtmosTheme();

  const getSeverityColors = (severity: AlertSeverity) => {
    switch (severity) {
      case 'SEVERE':
        return { bg: theme.colors.danger, text: theme.colors.text };
      case 'HIGH':
        return { bg: theme.colors.dangerMuted, text: theme.colors.danger };
      case 'MODERATE':
        return { bg: theme.colors.primaryMuted, text: theme.colors.primary };
      case 'LOW':
        return { bg: theme.colors.accentMuted, text: theme.colors.accent };
      default:
        return { bg: theme.colors.accentMuted, text: theme.colors.accent };
    }
  };

  const getAlertIcon = (type: AlertType): keyof typeof Ionicons.glyphMap => {
    const iconMap: { [K in AlertType]: keyof typeof Ionicons.glyphMap } = {
      RAIN: 'rainy',
      TEMPERATURE_HIGH: 'thermometer',
      TEMPERATURE_LOW: 'snow',
      WIND_HIGH: 'leaf',
      STORM: 'thunderstorm',
      SNOW: 'snow',
      DAILY_BRIEFING: 'sunny',
      SEVERE_WEATHER: 'warning',
    };
    return iconMap[type];
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const severityColors = getSeverityColors(alert.severity);

  return (
    <TouchableOpacity onPress={() => onPress?.(alert)} activeOpacity={0.8}>
      <GlassCard>
        <View style={[s`flex-row items-start justify-between`]}>
          {/* Alert Icon and Content */}
          <View style={[s`flex-row items-start flex-1 pr-3`]}>
            {/* Severity Badge */}
            <View 
              style={[s`w-8 h-8 rounded-2xl items-center justify-center mr-3`, { backgroundColor: severityColors.bg }]}
            >
              <Ionicons 
                name={getAlertIcon(alert.type)} 
                size={16} 
                color={severityColors.text} 
              />
            </View>

            {/* Alert Details */}
            <View style={[s`flex-1`]}>
              <Text 
                style={[s`text-base font-semibold mb-1`, { color: theme.colors.text, lineHeight: 20 }]}
              >
                {alert.title}
              </Text>
              
              <Text 
                style={[s`text-sm mb-2`, { color: theme.colors.textSecondary, lineHeight: 18 }]}
              >
                {alert.message}
              </Text>

              {/* Alert Metadata */}
              <View style={[s`flex-row items-center justify-between`]}>
                <View style={[s`flex-row items-center`]}>
                  {alert.location.cityName && (
                    <>
                      <Ionicons 
                        name="location" 
                        size={12} 
                        color={theme.colors.textTertiary} 
                      />
                      <Text 
                        style={[s`text-xs ml-1 mr-3`, { color: theme.colors.textTertiary }]}
                      > 
                        {alert.location.cityName}
                      </Text>
                    </>
                  )}
                  
                  <Text 
                    style={[s`text-xs`, { color: theme.colors.textTertiary }]}
                  >
                    {formatTime(alert.timestamp)}
                  </Text>
                </View>

                {/* Severity Label */}
                <Text 
                  style={{ 
                    color: severityColors.text,
                    backgroundColor: severityColors.bg,
                    fontSize: 12,
                    fontWeight: '500',
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 12,
                  }}
                >
                  {alert.severity.toLowerCase()}
                </Text>
              </View>
            </View>
          </View>

          {/* Dismiss Button */}
          {showDismiss && (
            <TouchableOpacity
              onPress={() => onDismiss?.(alert.id)}
              style={[s`w-8 h-8 items-center justify-center`]}
              activeOpacity={0.6}
            >
              <Ionicons 
                name="close" 
                size={16} 
                color={theme.colors.textTertiary} 
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Weather Data Preview (if available) */}
        {alert.weatherData && (
          <View style={[s`flex-row items-center mt-3 pt-3 border-t`, { borderTopColor: theme.colors.glassBorder }]}>
            {alert.weatherData.temperature && (
              <View style={[s`flex-row items-center mr-4`]}>
                <Ionicons 
                  name="thermometer-outline" 
                  size={14} 
                  color={theme.colors.textTertiary} 
                />
                <Text 
                  style={[s`text-xs ml-1`, { color: theme.colors.textTertiary }]}
                >
                  {Math.round(alert.weatherData.temperature)}°C
                </Text>
              </View>
            )}
            
            {alert.weatherData.windSpeed && (
              <View style={[s`flex-row items-center mr-4`]}>
                <Ionicons 
                  name="leaf-outline" 
                  size={14} 
                  color={theme.colors.textTertiary} 
                />
                <Text 
                  style={[s`text-xs ml-1`, { color: theme.colors.textTertiary }]}
                >
                  {Math.round(alert.weatherData.windSpeed)} km/h
                </Text>
              </View>
            )}
          </View>
        )}
      </GlassCard>
    </TouchableOpacity>
  );
}