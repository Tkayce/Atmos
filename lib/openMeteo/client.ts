import type { GetWeatherArgs, OpenMeteoResponse, WeatherError } from "./types";

const BASE_URL = "https://api.open-meteo.com/v1/forecast";

function buildUrl({ latitude, longitude }: GetWeatherArgs): string {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "wind_speed_10m",
      "weather_code",
    ].join(","),
    hourly: [
      "temperature_2m",
      "relative_humidity_2m",
      "wind_speed_10m",
      "weather_code",
    ].join(","),
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
    ].join(","),
    timezone: "auto",
  });

  return `${BASE_URL}?${params.toString()}`;
}

export async function getWeatherByCoords(
  args: GetWeatherArgs
): Promise<OpenMeteoResponse> {
  const url = buildUrl(args);

  let res: Response;
  try {
    res = await fetch(url);
  } catch (error) {
    const err: WeatherError = {
      type: "NETWORK",
      message: error instanceof Error ? error.message : "Network error",
    };
    throw err;
  }

  if (!res.ok) {
    const err: WeatherError = {
      type: "HTTP",
      message: `Request failed with status ${res.status}`,
    };
    throw err;
  }

  try {
    const json = (await res.json()) as OpenMeteoResponse;
    return json;
  } catch (error) {
    const err: WeatherError = {
      type: "PARSING",
      message: error instanceof Error ? error.message : "Parsing error",
    };
    throw err;
  }
}
