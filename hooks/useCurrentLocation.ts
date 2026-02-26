import { useCallback, useEffect, useState } from "react";
import {
    getCurrentPosition,
    requestLocationPermission,
    type LocationPermissionResult,
    type SimpleLocation,
} from "../lib/location/service";

export type LocationStatus =
  | "idle"
  | "requesting-permission"
  | "denied"
  | "locating"
  | "ready"
  | "error";

export type UseCurrentLocationState = {
  status: LocationStatus;
  location: SimpleLocation | null;
  permission: LocationPermissionResult | null;
  error: string | null;
  request: () => Promise<void>;
};

export function useCurrentLocation(): UseCurrentLocationState {
  const [status, setStatus] = useState<LocationStatus>("idle");
  const [location, setLocation] = useState<SimpleLocation | null>(null);
  const [permission, setPermission] = useState<LocationPermissionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback(async () => {
    try {
      setError(null);
      setStatus("requesting-permission");
      const perm = await requestLocationPermission();
      setPermission(perm);

      if (perm.status !== "granted") {
        setStatus("denied");
        return;
      }

      setStatus("locating");
      const loc = await getCurrentPosition();
      setLocation(loc);
      setStatus("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Location error");
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    // Trigger once on mount for now
    void request();
  }, [request]);

  return { status, location, permission, error, request };
}
