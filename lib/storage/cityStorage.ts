import AsyncStorage from "@react-native-async-storage/async-storage";
import type { City } from "../../features/weather/WeatherProvider";

const KEY = "cities";

export type PersistedCities = {
  cities: City[];
  activeCityId: string | null;
};

export async function loadCities(): Promise<PersistedCities | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedCities;
  } catch {
    return null;
  }
}

export async function saveCities(value: PersistedCities): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // ignore
  }
}
