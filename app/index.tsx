import { Ionicons } from "@expo/vector-icons";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { s } from "react-native-wind";
import type { RootTabParamList } from "../App";

import { GlassCard } from "../components/GlassCard";
import { GradientBackground } from "../components/GradientBackground";
import { useAlerts } from "../features/alerts/AlertsProvider";
import { AlertSummary } from "../features/alerts/components/AlertSummary";
import { useAtmosTheme } from "../features/theme/ThemeProvider";
import { useWeatherContext } from "../features/weather/WeatherProvider";
import { DailyForecastList } from "../features/weather/components/DailyForecastList";
import { HourlyForecastList } from "../features/weather/components/HourlyForecastList";
import { mapWmoToCondition } from "../features/weather/conditionMap";
import { useWeather } from "../features/weather/useWeather";
import { useCurrentLocation } from "../hooks/useCurrentLocation";

type DashboardNavigationProp = BottomTabNavigationProp<RootTabParamList, 'Dashboard'>;

export default function DashboardScreen() {
  const theme = useAtmosTheme();
  const navigation = useNavigation<DashboardNavigationProp>();
  const { cities, activeCityId } = useWeatherContext();
  const { addWeatherAlerts, generateDailyBriefing } = useAlerts();
  const { status: locStatus, location, error: locError, request } = useCurrentLocation();
  const [autoRefreshCount, setAutoRefreshCount] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Use active city if selected, otherwise use current location
  const activeCity = cities.find((c) => c.id === activeCityId);
  
  const coords = activeCity
    ? { latitude: activeCity.latitude, longitude: activeCity.longitude }
    : location
    ? { latitude: location.latitude, longitude: location.longitude }
    : null;

  const locationLabel = activeCity ? activeCity.name : "Current location";

  // Handle weather updates and trigger alerts
  const handleWeatherUpdate = async (weatherData: any, cityName?: string) => {
    try {
      await addWeatherAlerts(weatherData, cityName);
      
      // Generate daily briefing on first load of the day
      const now = new Date();
      const isNewDay = autoRefreshCount === 0 && now.getHours() >= 6; // After 6 AM
      if (isNewDay) {
        await generateDailyBriefing(weatherData, cityName);
      }
    } catch (error) {
      console.error('Failed to process weather alerts:', error);
    }
  };

  const { status: weatherStatus, data, isRefreshing, refetch, retryCount, isNetworkError } = useWeather(
    coords,
    {
      alertsEnabled: true,
      cityName: locationLabel,
      onWeatherUpdate: handleWeatherUpdate,
    }
  );

  // Auto-refresh every 5 minutes in background
  useEffect(() => {
    if (!coords || !data) return;

    const intervalId = setInterval(() => {
      void refetch();
      setAutoRefreshCount((prev) => prev + 1);
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(intervalId);
  }, [coords, data, refetch]);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000); // Update every second

    return () => clearInterval(timer);
  }, []);

  const loading =
    locStatus === "requesting-permission" ||
    locStatus === "locating" ||
    (weatherStatus === "loading" && !data);

  const onRefresh = async () => {
    if (!coords || (!activeCity && !location)) {
      await request();
    } else {
      await refetch();
    }
  };

  // Only show permission/error states if no city is active
  if (!activeCity && !location && locStatus === "denied") {
    return (
      <View style={[s`flex-1 items-center justify-center px-6`, { backgroundColor: theme.colors.background }]}>
        <Text style={[s`text-xl font-semibold mb-2`, { color: theme.colors.text }]}>
          Location permission denied
        </Text>
        <Text style={[s`text-sm mb-4 text-center`, { color: theme.colors.textSecondary }]}>
          Enable location or add a city manually from the Cities tab.
        </Text>
        <Text
          onPress={request}
          style={[s`text-base font-medium`, { color: theme.colors.accent }]}
        >
          Try request again
        </Text>
      </View>
    );
  }

  if (!activeCity && locStatus === "error" && locError) {
    return (
      <View style={[s`flex-1 items-center justify-center px-6`, { backgroundColor: theme.colors.background }]}>
        <Text style={[s`text-xl font-semibold mb-2`, { color: theme.colors.text }]}>
          Location error
        </Text>
        <Text style={[s`text-sm mb-4 text-center`, { color: theme.colors.textSecondary }]}>{locError}</Text>
        <Text
          onPress={request}
          style={[s`text-base font-medium`, { color: theme.colors.accent }]}
        >
          Retry
        </Text>
      </View>
    );
  }

  if (!data && loading) {
    return (
      <View style={[s`flex-1 items-center justify-center px-6`, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.accent} />
        <Text style={[s`mt-4 text-center`, { color: theme.colors.textSecondary }]}>
          {activeCity ? `Fetching weather for ${activeCity.name}…` : "Fetching local weather…"}
        </Text>
        {retryCount > 0 && (
          <Text style={[s`mt-2 text-xs text-center`, { color: theme.colors.textSecondary }]}>
            {isNetworkError 
              ? `Retrying due to connection issues (Attempt ${retryCount})…`
              : `Retrying (Attempt ${retryCount})…`
            }
          </Text>
        )}
      </View>
    );
  }

  if (!data && !activeCity) {
    return (
      <View style={[s`flex-1 items-center justify-center px-6`, { backgroundColor: theme.colors.background }]}>
        <Ionicons name="cloud-offline-outline" size={64} color={theme.colors.textSecondary} />
        <Text style={[s`text-xl font-semibold mb-2 mt-4`, { color: theme.colors.text }]}>
          {isNetworkError ? "Connection Issue" : "No Data Available"}
        </Text>
        <Text style={[s`text-sm mb-4 text-center`, { color: theme.colors.textSecondary }]}>
          {isNetworkError 
            ? "Please check your internet connection. We'll keep trying to fetch the weather data automatically."
            : "We couldn't load weather for your location yet. Pull down to refresh."
          }
        </Text>
        {isRefreshing && (
          <View style={s`mt-2 items-center`}>
            <ActivityIndicator size="small" color={theme.colors.accent} />
            {retryCount > 0 && (
              <Text style={[s`mt-2 text-xs`, { color: theme.colors.textSecondary }]}>
                Retrying automatically (Attempt {retryCount})…
              </Text>
            )}
          </View>
        )}
        {!isRefreshing && retryCount > 0 && (
          <Text style={[s`mt-2 text-xs`, { color: theme.colors.textSecondary }]}>
            Waiting to retry…
          </Text>
        )}
      </View>
    );
  }

  if (!data) {
    return (
      <View style={[s`flex-1 items-center justify-center px-6`, { backgroundColor: theme.colors.background }]}>
        <Ionicons name="cloud-offline-outline" size={64} color={theme.colors.textSecondary} />
        <Text style={[s`text-xl font-semibold mb-2 mt-4`, { color: theme.colors.text }]}>
          {isNetworkError ? "Connection Issue" : "No Data Available"}
        </Text>
        <Text style={[s`text-sm mb-4 text-center`, { color: theme.colors.textSecondary }]}>
          {isNetworkError 
            ? "Unable to connect to the internet. Please check your connection and we'll keep retrying."
            : "Unable to load weather data. Pull down to refresh."
          }
        </Text>
        {isRefreshing && (
          <View style={s`mt-2 items-center`}>
            <ActivityIndicator size="small" color={theme.colors.accent} />
            {retryCount > 0 && (
              <Text style={[s`mt-2 text-xs`, { color: theme.colors.textSecondary }]}>
                Retrying (Attempt {retryCount})…
              </Text>
            )}
          </View>
        )}
      </View>
    );
  }

  const condition = mapWmoToCondition(data.current.weather_code, theme.mode);

  const getThemeIcon = () => {
    return theme.themeMode === "light" ? "sunny-outline" : "moon-outline";
  };

  const dateString = currentTime.toLocaleDateString(undefined, { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  });
  const timeString = currentTime.toLocaleTimeString(undefined, { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  return (
    <GradientBackground colors={condition.gradient}>
      <View style={[s`pt-14 px-4 pb-4`, { backgroundColor: theme.colors.glassBackground, borderBottomWidth: 1, borderBottomColor: theme.colors.glassBorder }]}>
        <View style={s`flex-row items-start justify-between`}>
          <View style={s`flex-1`}>
            <Text style={[s`text-sm font-medium mb-1`, { color: theme.colors.textSecondary }]}>
              {dateString}
            </Text>
            <Text style={[s`text-2xl font-bold`, { color: theme.colors.text }]}>
              {timeString}
            </Text>
          </View>
          
          <TouchableOpacity
            onPress={theme.toggleTheme}
            style={[
              s`p-3 rounded-full`,
              { backgroundColor: theme.colors.glassBackground, borderWidth: 1, borderColor: theme.colors.glassBorder },
            ]}
            activeOpacity={0.7}
          >
            <Ionicons name={getThemeIcon()} size={20} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={s`flex-1`}
        contentContainerStyle={s`pb-10 px-4 pt-6`}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor="#e5e7eb"
          />
        }
      >
        {retryCount > 0 && isNetworkError && (
          <View style={[s`mb-4 p-4 rounded-2xl flex-row items-center`, { backgroundColor: theme.colors.glassBackground, borderWidth: 1, borderColor: theme.colors.glassBorder }]}>
            <Ionicons name="cloud-offline-outline" size={20} color={theme.colors.accent} />
            <View style={s`flex-1 ml-3`}>
              <Text style={[s`text-sm font-medium`, { color: theme.colors.text }]}>
                Connection Issue
              </Text>
              <Text style={[s`text-xs mt-1`, { color: theme.colors.textSecondary }]}>
                Retrying automatically. Please check your internet connection.
              </Text>
            </View>
            {isRefreshing && (
              <ActivityIndicator size="small" color={theme.colors.accent} />
            )}
          </View>
        )}
        
        <GlassCard>
          <View style={s`flex-row items-center justify-between`}>
            <View>
              <Text style={[s`text-xs mb-1`, { color: theme.colors.textSecondary }]}>{locationLabel}</Text>
              <Text style={[s`text-4xl font-semibold mb-1`, { color: theme.colors.text }]}>
                {Math.round(data.current.temperature_2m)}°
              </Text>
              <Text style={[s`text-xs`, { color: theme.colors.textSecondary }]}>{condition.id}</Text>
            </View>
            <View style={s` text-sm`}>
              {/* <WeatherIcon condition={condition} /> */}
            </View>
          </View>
        </GlassCard>

        {/* Weather Alerts Summary */}
        <View style={s`mt-6`}>
          <AlertSummary onViewAllPress={() => navigation.navigate('Alerts')} />
        </View>

        <View style={s`gap-3 mt-6`}>
          <Text style={[s`text-sm font-medium`, { color: theme.colors.text }]}>Next 24 hours</Text>
          <HourlyForecastList data={data} />
        </View>

        <View style={s`gap-3 mt-6`}>
          <Text style={[s`text-sm font-medium`, { color: theme.colors.text }]}>Next 7 days</Text>
          <DailyForecastList data={data} />
        </View>
      </ScrollView>
    </GradientBackground>
  );
}
