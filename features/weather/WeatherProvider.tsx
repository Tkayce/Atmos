import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type City = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
};

export type WeatherContextValue = {
  cities: City[];
  activeCityId: string | null;
  setActiveCityId: (id: string | null) => void;
  addCity: (city: City) => void;
  removeCity: (id: string) => void;
};

const WeatherContext = createContext<WeatherContextValue | undefined>(undefined);
const CITIES_STORAGE_KEY = "@atmos/cities";
const ACTIVE_CITY_STORAGE_KEY = "@atmos/active_city";

export function WeatherProvider({ children }: { children: ReactNode }) {
  const [cities, setCities] = useState<City[]>([]);
  const [activeCityId, setActiveCityId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Load cities and active city from storage on mount
  useEffect(() => {
    const loadFromStorage = async () => {
      try {
        const [citiesJson, activeId] = await Promise.all([
          AsyncStorage.getItem(CITIES_STORAGE_KEY),
          AsyncStorage.getItem(ACTIVE_CITY_STORAGE_KEY),
        ]);

        if (citiesJson) {
          const parsed = JSON.parse(citiesJson) as City[];
          setCities(parsed);
        }

        if (activeId) {
          setActiveCityId(activeId);
        }
      } catch (err) {
        console.error("Failed to load cities from storage", err);
      } finally {
        setLoaded(true);
      }
    };

    void loadFromStorage();
  }, []);

  // Save cities to storage whenever they change (after initial load)
  useEffect(() => {
    if (!loaded) return;

    const save = async () => {
      try {
        await AsyncStorage.setItem(CITIES_STORAGE_KEY, JSON.stringify(cities));
      } catch (err) {
        console.error("Failed to save cities to storage", err);
      }
    };

    void save();
  }, [cities, loaded]);

  // Save active city to storage whenever it changes (after initial load)
  useEffect(() => {
    if (!loaded) return;

    const save = async () => {
      try {
        if (activeCityId) {
          await AsyncStorage.setItem(ACTIVE_CITY_STORAGE_KEY, activeCityId);
        } else {
          await AsyncStorage.removeItem(ACTIVE_CITY_STORAGE_KEY);
        }
      } catch (err) {
        console.error("Failed to save active city to storage", err);
      }
    };

    void save();
  }, [activeCityId, loaded]);

  const addCity = (city: City) => {
    setCities((prev) => {
      if (prev.some((c) => c.id === city.id)) return prev;
      return [...prev, city];
    });
  };

  const removeCity = (id: string) => {
    setCities((prev) => prev.filter((c) => c.id !== id));
    setActiveCityId((current) => (current === id ? null : current));
  };

  const value: WeatherContextValue = {
    cities,
    activeCityId,
    setActiveCityId,
    addCity,
    removeCity,
  };

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

export function useWeatherContext() {
  const ctx = useContext(WeatherContext);
  if (!ctx) {
    throw new Error("useWeatherContext must be used within a WeatherProvider");
  }
  return ctx;
}
