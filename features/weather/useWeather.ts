import { useCallback, useEffect, useRef, useState } from "react";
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
  retryCount: number;
  isNetworkError: boolean;
};

export type UseWeatherOptions = {
  alertsEnabled?: boolean;
  cityName?: string;
  onWeatherUpdate?: (weatherData: OpenMeteoResponse, cityName?: string) => void;
};

const STALE_MS = 30 * 60 * 1000; // 30 minutes
const MAX_RETRY_ATTEMPTS = 10; // Maximum automatic retry attempts
const INITIAL_RETRY_DELAY = 1000; // 1 second
const MAX_RETRY_DELAY = 30000; // 30 seconds

export function useWeather(coords: Coords | null, options?: UseWeatherOptions): UseWeatherResult {
  const [status, setStatus] = useState<WeatherStatus>("idle");
  const [data, setData] = useState<OpenMeteoResponse | null>(null);
  const [error, setError] = useState<WeatherError | null>(null);
  const [isRefreshing, setRefreshing] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [isNetworkError, setIsNetworkError] = useState(false);
  
  const retryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isRetryingRef = useRef(false);

  // Helper to calculate exponential backoff delay
  const getRetryDelay = (attempt: number): number => {
    const delay = Math.min(INITIAL_RETRY_DELAY * Math.pow(2, attempt), MAX_RETRY_DELAY);
    return delay;
  };

  // Auto-retry function with exponential backoff
  const fetchWithRetry = useCallback(async (
    latitude: number,
    longitude: number,
    attempt: number = 0,
    isManualRetry: boolean = false
  ): Promise<void> => {
    try {
      const fresh = await getWeatherByCoords({ latitude, longitude });
      setData(fresh);
      setCachedWeather(latitude, longitude, fresh);
      await saveWeather(latitude, longitude, { data: fresh, fetchedAt: Date.now() });
      setError(null);
      setStatus("ready");
      setRetryCount(0);
      setIsNetworkError(false);
      isRetryingRef.current = false;
      
      // Trigger alerts check if enabled
      if (options?.alertsEnabled && options?.onWeatherUpdate) {
        options.onWeatherUpdate(fresh, options.cityName);
      }
    } catch (err) {
      const weatherError = err as WeatherError;
      setError(weatherError);
      
      const isNetwork = weatherError.type === "NETWORK";
      setIsNetworkError(isNetwork);
      
      // Only auto-retry if we haven't exceeded max attempts and it's not a manual retry failure
      if (attempt < MAX_RETRY_ATTEMPTS && !isManualRetry) {
        const delay = getRetryDelay(attempt);
        setRetryCount(attempt + 1);
        
        // Clear any existing timeout
        if (retryTimeoutRef.current) {
          clearTimeout(retryTimeoutRef.current);
        }
        
        // Schedule retry
        retryTimeoutRef.current = setTimeout(() => {
          void fetchWithRetry(latitude, longitude, attempt + 1);
        }, delay);
      } else {
        // Max retries reached or manual retry failed
        setRetryCount(attempt);
        if (!data) {
          setStatus("error");
        }
        isRetryingRef.current = false;
      }
    }
  }, [data]);

  const loadFromCacheAndMaybeFetch = useCallback(async () => {
    if (!coords) return;

    const { latitude, longitude } = coords;

    const inMemory = getCachedWeather(latitude, longitude);
    const now = Date.now();
    let hasCache = false;

    if (inMemory) {
      setData(inMemory.data);
      setStatus("ready");
      hasCache = true;
      if (now - inMemory.fetchedAt < STALE_MS) {
        return;
      }
    } else {
      const persisted = await loadWeather(latitude, longitude);
      if (persisted) {
        setData(persisted.data);
        setStatus("ready");
        hasCache = true;
        if (now - persisted.fetchedAt < STALE_MS) {
          return;
        }
      }
    }

    setStatus((prev) => (prev === "ready" ? "ready" : "loading"));
    setRefreshing(true);

    // If we have cached data, refresh silently without showing retry count
    if (hasCache) {
      try {
        const fresh = await getWeatherByCoords({ latitude, longitude });
        setData(fresh);
        setCachedWeather(latitude, longitude, fresh);
        await saveWeather(latitude, longitude, { data: fresh, fetchedAt: Date.now() });
        setError(null);
        setStatus("ready");
        setRetryCount(0);
        setIsNetworkError(false);
        
        // Trigger alerts check if enabled
        if (options?.alertsEnabled && options?.onWeatherUpdate) {
          options.onWeatherUpdate(fresh, options.cityName);
        }
      } catch (err) {
        // Silent fail when we have cached data - don't update error state or retry count
       
      }
      setRefreshing(false);
    } else {
      // No cached data, use retry mechanism
      await fetchWithRetry(latitude, longitude, 0);
      setRefreshing(false);
    }
  }, [coords, fetchWithRetry]);

  useEffect(() => {
    void loadFromCacheAndMaybeFetch();
    
    // Cleanup retry timeout on unmount
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [loadFromCacheAndMaybeFetch]);

  const refetch = useCallback(async () => {
    if (!coords) return;
    
    // Clear any ongoing retries
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
    }
    
    const { latitude, longitude } = coords;
    setRefreshing(true);
    setRetryCount(0);
    isRetryingRef.current = true;
    
    // Manual refetch - try once without retry mechanism
    try {
      const fresh = await getWeatherByCoords({ latitude, longitude });
      setData(fresh);
      setCachedWeather(latitude, longitude, fresh);
      await saveWeather(latitude, longitude, { data: fresh, fetchedAt: Date.now() });
      setError(null);
      setStatus("ready");
      setIsNetworkError(false);
      
      // Trigger alerts check if enabled
      if (options?.alertsEnabled && options?.onWeatherUpdate) {
        options.onWeatherUpdate(fresh, options.cityName);
      }
    } catch (err) {
      const weatherError = err as WeatherError;
      setError(weatherError);
      setIsNetworkError(weatherError.type === "NETWORK");
      // If manual refetch fails, start auto-retry only if we don't have data
      if (!data) {
        await fetchWithRetry(latitude, longitude, 0, false);
      }
    }
    
    setRefreshing(false);
    isRetryingRef.current = false;
  }, [coords, data, fetchWithRetry]);

  return { status, data, error, isRefreshing, refetch, retryCount, isNetworkError };
}
