import React from "react";
import { View } from "react-native";
import { s } from "react-native-wind";
import type { ConditionVisual } from "../features/weather/conditionMap";

export function WeatherHeroAnimation({
  condition,
}: {
  condition: ConditionVisual;
}) {
  // Placeholder for Lottie or other animations; currently a styled box
  return <View style={s`h-24 w-24 rounded-full bg-white/10`} />;
}
