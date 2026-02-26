export type WeatherUnits = {
  temperature: string;
  windSpeed: string;
  humidity: string;
};

export type OpenMeteoHourly = {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m: number[];
  wind_speed_10m: number[];
  weather_code: number[];
};

export type OpenMeteoDaily = {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
};

export type OpenMeteoCurrent = {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  wind_speed_10m: number;
  weather_code: number;
};

export type OpenMeteoResponse = {
  latitude: number;
  longitude: number;
  timezone: string;
  current: OpenMeteoCurrent;
  hourly: OpenMeteoHourly;
  daily: OpenMeteoDaily;
};

export type WeatherErrorType =
  | "NETWORK"
  | "HTTP"
  | "PARSING"
  | "UNKNOWN";

export type WeatherError = {
  type: WeatherErrorType;
  message: string;
};

export type Coords = {
  latitude: number;
  longitude: number;
};

export type GetWeatherArgs = Coords & {
  hourlyHours?: number;
};
