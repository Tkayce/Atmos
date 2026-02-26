/**
 * Geocoding service using Open-Meteo Geocoding API
 * Converts city names to coordinates
 */

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string; // State/province
}

export interface GeocodingError {
  type: 'NETWORK' | 'NO_RESULTS' | 'PARSING';
  message: string;
}

/**
 * Search for cities by name
 * @param cityName - The city name to search for
 * @returns Array of matching cities with coordinates
 */
export async function searchCityByName(
  cityName: string
): Promise<{ results: GeocodingResult[] } | { error: GeocodingError }> {
  if (!cityName.trim()) {
    return {
      error: {
        type: 'NO_RESULTS',
        message: 'Please enter a city name',
      },
    };
  }

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      cityName
    )}&count=10&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
      return {
        error: {
          type: 'NETWORK',
          message: `HTTP ${response.status}: ${response.statusText}`,
        },
      };
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      return {
        error: {
          type: 'NO_RESULTS',
          message: `No cities found matching "${cityName}"`,
        },
      };
    }

    const results: GeocodingResult[] = data.results.map((result: any) => ({
      id: result.id,
      name: result.name,
      latitude: result.latitude,
      longitude: result.longitude,
      country: result.country,
      admin1: result.admin1,
    }));

    return { results };
  } catch (error) {
    return {
      error: {
        type: 'PARSING',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      },
    };
  }
}
