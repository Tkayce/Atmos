import { Stack } from "expo-router";
import { ThemeProvider } from "../features/theme/ThemeProvider";
import { WeatherProvider } from "../features/weather/WeatherProvider";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <WeatherProvider>
        <Stack />
      </WeatherProvider>
    </ThemeProvider>
  );
}
