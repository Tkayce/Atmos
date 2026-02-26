import * as Location from "expo-location";

export type LocationPermissionStatus =
  | "undetermined"
  | "granted"
  | "denied";

export type LocationPermissionResult = {
  status: LocationPermissionStatus;
  canAskAgain: boolean;
};

export type SimpleLocation = {
  latitude: number;
  longitude: number;
};

export async function requestLocationPermission(): Promise<LocationPermissionResult> {
  const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();

  return {
    status,
    canAskAgain,
  };
}

export async function getCurrentPosition(): Promise<SimpleLocation> {
  const position = await Location.getCurrentPositionAsync({});

  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
}
