import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { s } from "react-native-wind";

import { GlassCard } from "../../components/GlassCard";
import { GradientBackground } from "../../components/GradientBackground";
import { useAtmosTheme } from "../../features/theme/ThemeProvider";
import { useWeatherContext, type City } from "../../features/weather/WeatherProvider";
import { mapWmoToCondition } from "../../features/weather/conditionMap";
import { useWeather } from "../../features/weather/useWeather";
import { searchCityByName, type GeocodingResult } from "../../lib/geocoding/service";

function CityCard({ city, isActive }: { city: City; isActive: boolean }) {
  const theme = useAtmosTheme();
  const { setActiveCityId, removeCity } = useWeatherContext();
  const { data, status } = useWeather({
    latitude: city.latitude,
    longitude: city.longitude,
  });

  const loading = status === "loading";
  const condition = data ? mapWmoToCondition(data.current.weather_code, theme.mode) : null;

  return (
    <TouchableOpacity
      onPress={() => setActiveCityId(city.id)}
      activeOpacity={0.7}
    >
      <GlassCard>
        <View style={s`flex-row items-center justify-between`}>
          <View style={s`flex-1`}>
            <View style={s`flex-row items-center gap-2 mb-1`}>
              <Text style={[s`text-lg font-semibold`, { color: theme.colors.text }]}>{city.name}</Text>
              {isActive && (
                <View style={[s`px-2 py-0.5 rounded-full ml-2`, { backgroundColor: theme.colors.primaryMuted }]}>
                  <Text style={[s`text-[10px] font-medium`, { color: theme.colors.primary }]}>ACTIVE</Text>
                </View>
              )}
            </View>
            
            <Text style={[s`text-xs mb-2`, { color: theme.colors.textTertiary }]}>
              {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
            </Text>

            {loading && <ActivityIndicator size="small" color={theme.colors.textTertiary} />}
            
            {data && condition && (
              <View style={s`flex-row items-center gap-3`}>
                <Text style={[s`text-3xl font-semibold`, { color: theme.colors.text }]}>
                  {Math.round(data.current.temperature_2m)}°
                </Text>
                <View>
                  <Text style={[s`text-sm`, { color: theme.colors.textSecondary }]}>{condition.id}</Text>
                  <Text style={[s`text-xs`, { color: theme.colors.textTertiary }]}>
                    H:{Math.round(data.current.relative_humidity_2m)}% · 
                    W:{Math.round(data.current.wind_speed_10m)}km/h
                  </Text>
                </View>
              </View>
            )}
          </View>

          <View style={s`items-end gap-2`}>
            <TouchableOpacity
              onPress={() => removeCity(city.id)}
              style={[s`p-2 rounded-full`, { backgroundColor: theme.colors.dangerMuted }]}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={18} color={theme.colors.danger} />
            </TouchableOpacity>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}

export default function CitiesScreen() {
  const theme = useAtmosTheme();
  const { cities, activeCityId, addCity } = useWeatherContext();
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Debounced search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setSearchError(null);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      
      const result = await searchCityByName(searchQuery);
      
      if ("error" in result) {
        setSearchError(result.error.message);
        setSearchResults([]);
      } else {
        setSearchResults(result.results);
        setSearchError(null);
      }
      
      setSearching(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelectCity = (result: GeocodingResult) => {
    const displayName = result.admin1 
      ? `${result.name}, ${result.admin1}, ${result.country}`
      : `${result.name}, ${result.country}`;

    const newCity: City = {
      id: `${Date.now()}-${Math.random()}`,
      name: displayName,
      latitude: result.latitude,
      longitude: result.longitude,
    };

    addCity(newCity);
    setSearchQuery("");
    setSearchResults([]);
    setShowAddForm(false);
  };

  const getThemeIcon = () => {
    return theme.themeMode === "light" ? "sunny-outline" : "moon-outline";
  };

  return (
    <GradientBackground colors={[theme.colors.background, theme.colors.backgroundSecondary]}>
      <View style={[s`pt-14 px-4 pb-4`, { backgroundColor: theme.colors.glassBackground, borderBottomWidth: 1, borderBottomColor: theme.colors.glassBorder }]}>
        <View style={s`flex-row items-center justify-between`}>
          <Text style={[s`text-3xl font-bold`, { color: theme.colors.text }]}>Cities</Text>
          
          <View style={s`flex-row gap-3`}>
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
            
            <TouchableOpacity
              onPress={() => setShowAddForm(!showAddForm)}
              style={[
                s`p-3 rounded-full`,
                { backgroundColor: showAddForm ? theme.colors.dangerMuted : theme.colors.primaryMuted }
              ]}
              activeOpacity={0.7}
            >
              <Ionicons
                name={showAddForm ? "close" : "add"}
                size={24}
                color={showAddForm ? theme.colors.danger : theme.colors.primary}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        style={s`flex-1`}
        contentContainerStyle={s`pb-10 px-4 pt-6`}
      >

        {showAddForm && (
          <View style={s`mb-6`}>
            <GlassCard>
              <Text style={[s`text-base font-semibold mb-3`, { color: theme.colors.text }]}>
                Add New City
              </Text>

              <View style={s`gap-3`}>
                <View>
                  <Text style={[s`text-xs font-medium mb-1.5`, { color: theme.colors.textSecondary }]}>
                    Search City
                  </Text>
                  <View style={s`relative`}>
                    <TextInput
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      placeholder="e.g., New York, London, Tokyo"
                      placeholderTextColor={theme.colors.placeholder}
                      style={[
                        s`px-3 py-2.5 rounded-xl pr-10`,
                        {
                          backgroundColor: theme.colors.inputBackground,
                          borderWidth: 1,
                          borderColor: theme.colors.inputBorder,
                          color: theme.colors.text,
                        },
                      ]}
                      autoCorrect={false}
                    />
                    {searching && (
                      <View style={s`absolute right-3 top-3`}>
                        <ActivityIndicator size="small" color={theme.colors.textTertiary} />
                      </View>
                    )}
                  </View>
                </View>

                {searchError && (
                  <View style={[s`px-3 py-2 rounded-lg`, { backgroundColor: theme.colors.dangerMuted }]}>
                    <Text style={[s`text-xs`, { color: theme.colors.danger }]}>{searchError}</Text>
                  </View>
                )}

                {searchResults.length > 0 && (
                  <View style={s`gap-2`}>
                    <Text style={[s`text-xs font-medium`, { color: theme.colors.textSecondary }]}>
                      Select a city:
                    </Text>
                    <ScrollView style={s`max-h-60`} nestedScrollEnabled>
                      {searchResults.map((result) => (
                        <TouchableOpacity
                          key={result.id}
                          onPress={() => handleSelectCity(result)}
                          style={[
                            s`px-3 py-3 rounded-lg mb-2`,
                            { backgroundColor: theme.colors.inputBackground, borderWidth: 1, borderColor: theme.colors.inputBorder }
                          ]}
                          activeOpacity={0.7}
                        >
                          <Text style={[s`text-sm font-medium`, { color: theme.colors.text }]}>
                            {result.name}
                          </Text>
                          <Text style={[s`text-xs mt-0.5`, { color: theme.colors.textTertiary }]}>
                            {result.admin1 ? `${result.admin1}, ${result.country}` : result.country}
                          </Text>
                          <Text style={[s`text-[10px] mt-1`, { color: theme.colors.textTertiary }]}>
                            {result.latitude.toFixed(2)}°, {result.longitude.toFixed(2)}°
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>
            </GlassCard>
          </View>
        )}

        {cities.length === 0 ? (
          <GlassCard>
            <View style={s`items-center py-8`}>
              <Ionicons name="location-outline" size={48} color={theme.colors.textTertiary} />
              <Text style={[s`text-lg font-semibold mt-4 mb-2`, { color: theme.colors.text }]}>
                No cities yet
              </Text>
              <Text style={[s`text-sm text-center`, { color: theme.colors.textTertiary }]}>
                Add your favorite cities to track weather across multiple locations
              </Text>
            </View>
          </GlassCard>
        ) : (
          <View style={s`gap-5`}>
            {cities.map((city) => (
              <CityCard
                key={city.id}
                city={city}
                isActive={city.id === activeCityId}
              />
            ))}
          </View>
        )}

        <View style={s`mt-6 px-2`}>
          <Text style={[s`text-xs text-center`, { color: theme.colors.textTertiary }]}>
            Tip: Simply search by city name to add new locations
          </Text>
        </View>
      </ScrollView>
    </GradientBackground>
  );
}
