import AsyncStorage from "@react-native-async-storage/async-storage";
import type { OpenMeteoResponse } from "../openMeteo/types";

const PREFIX = "weather:";

function key(latitude: number, longitude: number): string {
  return `${PREFIX}${latitude.toFixed(3)},${longitude.toFixed(3)}`;
}

export type PersistedWeather = {
  data: OpenMeteoResponse;
  fetchedAt: number;
};

export async function loadWeather(latitude: number, longitude: number) {
  try {
    const raw = await AsyncStorage.getItem(key(latitude, longitude));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedWeather;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveWeather(
  latitude: number,
  longitude: number,
  value: PersistedWeather
) {
  try {
    await AsyncStorage.setItem(key(latitude, longitude), JSON.stringify(value));
  } catch {
    // ignore
  }
}
