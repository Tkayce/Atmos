import { useCallback, useEffect, useState } from "react";
import { getWeatherByCoords } from "../../lib/openMeteo/client";
import type { Coords, OpenMeteoResponse, WeatherError } from "../../lib/openMeteo/types";
import { getCachedWeather, setCachedWeather } from "../../lib/storage/cache";
import { loadWeather, saveWeather } from "../../lib/storage/weatherStorage";

export type WeatherStatus = "idle" | "loading" | "ready" | "error";

export type UseWeatherResult = {
  status: WeatherStatus;
  data: OpenMeteoResponse | null;
  error: WeatherError | null;
  isRefreshing: boolean;
  refetch: () => Promise<void>;
};

const STALE_MS = 30 * 60 * 1000; // 30 minutes

export function useWeather(coords: Coords | null): UseWeatherResult {
  const [status, setStatus] = useState<WeatherStatus>("idle");
  const [data, setData] = useState<OpenMeteoResponse | null>(null);
  const [error, setError] = useState<WeatherError | null>(null);
  const [isRefreshing, setRefreshing] = useState(false);

  const loadFromCacheAndMaybeFetch = useCallback(async () => {
    if (!coords) return;

    const { latitude, longitude } = coords;

    const inMemory = getCachedWeather(latitude, longitude);
    const now = Date.now();

    if (inMemory) {
      setData(inMemory.data);
      setStatus("ready");
      if (now - inMemory.fetchedAt < STALE_MS) {
        return;
      }
    } else {
      const persisted = await loadWeather(latitude, longitude);
      if (persisted) {
        setData(persisted.data);
        setStatus("ready");
        if (now - persisted.fetchedAt < STALE_MS) {
          return;
        }
      }
    }

    setStatus((prev) => (prev === "ready" ? "ready" : "loading"));
    setRefreshing(true);

    try {
      const fresh = await getWeatherByCoords({ latitude, longitude });
      setData(fresh);
      setCachedWeather(latitude, longitude, fresh);
      await saveWeather(latitude, longitude, { data: fresh, fetchedAt: Date.now() });
      setError(null);
      setStatus("ready");
    } catch (err) {
      setError(err as WeatherError);
      if (!data) {
        setStatus("error");
      }
    } finally {
      setRefreshing(false);
    }
  }, [coords, data]);

  useEffect(() => {
    void loadFromCacheAndMaybeFetch();
  }, [loadFromCacheAndMaybeFetch]);

  const refetch = useCallback(async () => {
    if (!coords) return;
    const { latitude, longitude } = coords;
    setRefreshing(true);
    try {
      const fresh = await getWeatherByCoords({ latitude, longitude });
      setData(fresh);
      setCachedWeather(latitude, longitude, fresh);
      await saveWeather(latitude, longitude, { data: fresh, fetchedAt: Date.now() });
      setError(null);
      setStatus("ready");
    } catch (err) {
      setError(err as WeatherError);
    } finally {
      setRefreshing(false);
    }
  }, [coords]);

  return { status, data, error, isRefreshing, refetch };
}
