import type { OpenMeteoResponse } from "../openMeteo/types";

export type CachedWeatherEntry = {
  data: OpenMeteoResponse;
  fetchedAt: number;
};

const cache = new Map<string, CachedWeatherEntry>();

function keyFromCoords(latitude: number, longitude: number): string {
  return `${latitude.toFixed(3)},${longitude.toFixed(3)}`;
}

export function getCachedWeather(latitude: number, longitude: number) {
  return cache.get(keyFromCoords(latitude, longitude)) ?? null;
}

export function setCachedWeather(
  latitude: number,
  longitude: number,
  data: OpenMeteoResponse
) {
  cache.set(keyFromCoords(latitude, longitude), {
    data,
    fetchedAt: Date.now(),
  });
}
