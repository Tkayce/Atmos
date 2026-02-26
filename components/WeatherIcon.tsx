import React from "react";
import { Text } from "react-native";
import { s } from "react-native-wind";
import { useAtmosTheme } from "../features/theme/ThemeProvider";
import type { ConditionVisual } from "../features/weather/conditionMap";

export function WeatherIcon({ condition }: { condition: ConditionVisual }) {
  const theme = useAtmosTheme();
  // Placeholder: map icon string to actual icon library later
  return <Text style={[s`text-4xl`, { color: theme.colors.text }]}>{condition.icon}</Text>;
}
