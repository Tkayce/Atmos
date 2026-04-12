import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { s } from "react-native-wind";
import { GlassCard } from "../../../components/GlassCard";
import { useAtmosTheme } from "../../theme/ThemeProvider";
import { useAlerts } from "../AlertsProvider";
import { AlertTriggerCondition, AlertType } from "../types";

export function AlertSettings() {
  const theme = useAtmosTheme();
  const { preferences, updatePreferences } = useAlerts();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const updateCondition = (type: AlertType, updates: Partial<AlertTriggerCondition>) => {
    updatePreferences({
      conditions: {
        ...preferences.conditions,
        [type]: {
          ...preferences.conditions[type],
          ...updates,
        },
      },
    });
  };

  const updateQuietHours = (field: 'enabled' | 'startHour' | 'endHour', value: boolean | number) => {
    updatePreferences({
      quietHours: {
        ...preferences.quietHours,
        [field]: value,
      },
    });
  };

  const updateDailyBriefing = (field: keyof typeof preferences.dailyBriefing, value: boolean | number) => {
    updatePreferences({
      dailyBriefing: {
        ...preferences.dailyBriefing,
        [field]: value,
      },
    });
  };

  const formatHour = (hour: number) => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:00 ${period}`;
  };

  const alertTypes: Array<{ type: AlertType; title: string; description: string; icon: keyof typeof Ionicons.glyphMap }> = [
    { type: 'RAIN', title: 'Rain Alerts', description: 'Get notified when rain is expected', icon: 'rainy' },
    { type: 'TEMPERATURE_HIGH', title: 'High Temperature', description: 'Alerts for very hot weather', icon: 'thermometer' },
    { type: 'TEMPERATURE_LOW', title: 'Low Temperature', description: 'Alerts for very cold weather', icon: 'snow' },
    { type: 'WIND_HIGH', title: 'High Wind', description: 'Alerts for strong winds', icon: 'leaf' },
    { type: 'STORM', title: 'Storm Warnings', description: 'Thunderstorm and severe weather alerts', icon: 'thunderstorm' },
    { type: 'SNOW', title: 'Snow Alerts', description: 'Get notified when snow is expected', icon: 'snow' },
  ];

  return (
    <ScrollView style={[s`flex-1`]} showsVerticalScrollIndicator={false}>
      <View style={[s`p-4`]}>
        
        {/* Global Settings */}
        <View style={[s`mb-4`]}>
        <GlassCard>
          <View style={[s`flex-row items-center justify-between mb-4`]}>
            <View style={[s`flex-row items-center`]}>
              <Ionicons name="notifications" size={20} color={theme.colors.text} />
              <Text style={[s`text-lg font-semibold ml-3`, { color: theme.colors.text }]}>
                Notifications
              </Text>
            </View>
            <Switch
              value={preferences.globalEnabled}
              onValueChange={(value) => updatePreferences({ globalEnabled: value })}
              trackColor={{ false: theme.colors.backgroundSecondary, true: theme.colors.primary }}
              thumbColor={preferences.globalEnabled ? theme.colors.background : theme.colors.textTertiary}
            />
          </View>

          {/* Notification Settings */}
          {preferences.globalEnabled && (
            <View style={[s`mb-3`]}>
              <View style={[s`flex-row items-center justify-between mb-3`]}>
                <Text style={[s`text-sm`, { color: theme.colors.textSecondary }]}>
                  Sound
                </Text>
                <Switch
                  value={preferences.notificationSettings.sound}
                  onValueChange={(value) => updatePreferences({
                    notificationSettings: { ...preferences.notificationSettings, sound: value }
                  })}
                  trackColor={{ false: theme.colors.backgroundSecondary, true: theme.colors.primary }}
                  thumbColor={preferences.notificationSettings.sound ? theme.colors.background : theme.colors.textTertiary}
                />
              </View>

              <View style={[s`flex-row items-center justify-between`]}>
                <Text style={[s`text-sm`, { color: theme.colors.textSecondary }]}>
                  Vibration
                </Text>
                <Switch
                  value={preferences.notificationSettings.vibration}
                  onValueChange={(value) => updatePreferences({
                    notificationSettings: { ...preferences.notificationSettings, vibration: value }
                  })}
                  trackColor={{ false: theme.colors.backgroundSecondary, true: theme.colors.primary }}
                  thumbColor={preferences.notificationSettings.vibration ? theme.colors.background : theme.colors.textTertiary}
                />
              </View>
            </View>
          )}
        </GlassCard>
        </View>

        {/* Daily Briefing */}
        <View style={[s`mb-4`]}>
        <GlassCard>
          <TouchableOpacity 
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
            onPress={() => toggleSection('briefing')}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <Ionicons name="sunny" size={20} color={theme.colors.text} />
              <Text style={[s`text-lg font-semibold ml-3`, { color: theme.colors.text }]}>
                Daily Briefing
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Switch
                value={preferences.dailyBriefing.enabled}
                onValueChange={(value) => updateDailyBriefing('enabled', value)}
                trackColor={{ false: theme.colors.backgroundSecondary, true: theme.colors.primary }}
                thumbColor={preferences.dailyBriefing.enabled ? theme.colors.background : theme.colors.textTertiary}
              />
              <Ionicons 
                name={expandedSections.has('briefing') ? "chevron-up" : "chevron-down"} 
                size={16} 
                color={theme.colors.textTertiary}
                style={{ marginLeft: 8 }}
              />
            </View>
          </TouchableOpacity>

          {expandedSections.has('briefing') && preferences.dailyBriefing.enabled && (
            <View style={{ marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: theme.colors.glassBorder }}>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 14, marginBottom: 12 }}>
                Get a daily weather summary at {formatHour(preferences.dailyBriefing.time)}
              </Text>
              
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <Text style={[s`text-sm`, { color: theme.colors.textSecondary }]}>
                  Include Forecast
                </Text>
                <Switch
                  value={preferences.dailyBriefing.includeForecast}
                  onValueChange={(value) => updateDailyBriefing('includeForecast', value)}
                  trackColor={{ false: theme.colors.backgroundSecondary, true: theme.colors.primary }}
                  thumbColor={preferences.dailyBriefing.includeForecast ? theme.colors.background : theme.colors.textTertiary}
                />
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={[s`text-sm`, { color: theme.colors.textSecondary }]}>
                  Include Recommendations
                </Text>
                <Switch
                  value={preferences.dailyBriefing.includeRecommendations}
                  onValueChange={(value) => updateDailyBriefing('includeRecommendations', value)}
                  trackColor={{ false: theme.colors.backgroundSecondary, true: theme.colors.primary }}
                  thumbColor={preferences.dailyBriefing.includeRecommendations ? theme.colors.background : theme.colors.textTertiary}
                />
              </View>
            </View>
          )}
        </GlassCard>
        </View>

        {/* Quiet Hours */}
        <View style={[s`mb-4`]}>
        <GlassCard>
          <TouchableOpacity 
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
            onPress={() => toggleSection('quiet')}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <Ionicons name="moon" size={20} color={theme.colors.text} />
              <Text style={{ color: theme.colors.text, fontSize: 18, fontWeight: '600', marginLeft: 12 }}>
                Quiet Hours
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Switch
                value={preferences.quietHours.enabled}
                onValueChange={(value) => updateQuietHours('enabled', value)}
                trackColor={{ false: theme.colors.backgroundSecondary, true: theme.colors.primary }}
                thumbColor={preferences.quietHours.enabled ? theme.colors.background : theme.colors.textTertiary}
              />
              <Ionicons 
                name={expandedSections.has('quiet') ? "chevron-up" : "chevron-down"} 
                size={16} 
                color={theme.colors.textTertiary}
                style={{ marginLeft: 8 }}
              />
            </View>
          </TouchableOpacity>

          {expandedSections.has('quiet') && preferences.quietHours.enabled && (
            <View style={{ marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: theme.colors.glassBorder }}>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 14, marginBottom: 12 }}>
                No notifications between {formatHour(preferences.quietHours.startHour)} and {formatHour(preferences.quietHours.endHour)}
              </Text>
            </View>
          )}
        </GlassCard>
        </View>

        {/* Alert Types */}
        <View style={[s`mb-4`]}>
        <GlassCard>
          <TouchableOpacity 
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}
            onPress={() => toggleSection('alerts')}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="warning" size={20} color={theme.colors.text} />
              <Text style={{ color: theme.colors.text, fontSize: 18, fontWeight: '600', marginLeft: 12  }}>
                Alert Types
              </Text>
            </View>
            <Ionicons 
              name={expandedSections.has('alerts') ? "chevron-up" : "chevron-down"} 
              size={16} 
              color={theme.colors.textTertiary}
            />
          </TouchableOpacity>

          {expandedSections.has('alerts') && (
            <View>
              {alertTypes.map((alertType, index) => {
                const condition = preferences.conditions[alertType.type];
                return (
                  <View key={alertType.type} style={{ marginBottom: index < alertTypes.length - 1 ? 16 : 0 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                        <Ionicons name={alertType.icon} size={16} color={theme.colors.textSecondary} />
                        <View style={{ marginLeft: 12, flex: 1 }}>
                          <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: '500' }}>
                            {alertType.title}
                          </Text>
                          <Text style={{ color: theme.colors.textTertiary, fontSize: 14 }}>
                            {alertType.description}
                          </Text>
                        </View>
                      </View>
                      <Switch
                        value={condition.enabled}
                        onValueChange={(value) => updateCondition(alertType.type, { enabled: value })}
                        trackColor={{ false: theme.colors.backgroundSecondary, true: theme.colors.primary }}
                        thumbColor={condition.enabled ? theme.colors.background : theme.colors.textTertiary}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </GlassCard>
        </View>

        {/* Theme */}
        <View style={[s`mb-4`]}>
        <GlassCard>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons 
                name={theme.themeMode === "light" ? "sunny" : "moon"} 
                size={20} 
                color={theme.colors.text} 
              />
              <Text style={{ color: theme.colors.text, fontSize: 18, fontWeight: '600', marginLeft: 12 }}>
                Appearance
              </Text>
            </View>
            
            <TouchableOpacity
              onPress={theme.toggleTheme}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: theme.colors.glassBorder,
                borderRadius: 16,
                padding: 2,
              }}
              activeOpacity={0.8}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: theme.themeMode === "light" ? theme.colors.primary : "transparent",
                  borderRadius: 14,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                }}
              >
                <Ionicons name="sunny" size={14} color={theme.themeMode === "light" ? theme.colors.background : theme.colors.textSecondary} />
                <Text style={{ 
                  color: theme.themeMode === "light" ? theme.colors.background : theme.colors.textSecondary, 
                  fontSize: 12, 
                  fontWeight: '500',
                  marginLeft: 4 
                }}>
                  Light
                </Text>
              </View>
              
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: theme.themeMode === "dark" ? theme.colors.primary : "transparent",
                  borderRadius: 14,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                }}
              >
                <Ionicons name="moon" size={14} color={theme.themeMode === "dark" ? theme.colors.background : theme.colors.textSecondary} />
                <Text style={{ 
                  color: theme.themeMode === "dark" ? theme.colors.background : theme.colors.textSecondary, 
                  fontSize: 12, 
                  fontWeight: '500',
                  marginLeft: 4 
                }}>
                  Dark
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </GlassCard>
        </View>
      </View>
    </ScrollView>
  );
}