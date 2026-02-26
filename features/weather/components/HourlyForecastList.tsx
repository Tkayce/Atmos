import React, { useMemo } from "react";
import { FlatList, Text, View } from "react-native";
import { s } from "react-native-wind";
import type { OpenMeteoResponse } from "../../../lib/openMeteo/types";
import { useAtmosTheme } from "../../theme/ThemeProvider";
import { mapWmoToCondition } from "../conditionMap";

export function HourlyForecastList({ data }: { data: OpenMeteoResponse }) {
  const theme = useAtmosTheme();
  const items = useMemo(() => {
    const { hourly } = data;
    return hourly.time.map((time, index) => {
      const date = new Date(time);
      const hour = date.getHours();
      return {
        key: `${time}-${index}`,
        label: `${hour}:00`,
        temp: Math.round(hourly.temperature_2m[index]),
        code: hourly.weather_code[index],
      };
    });
  }, [data]);

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.key}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s`gap-3 py-2`}
      ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
      renderItem={({ item }) => {
        const visual = mapWmoToCondition(item.code, theme.mode);
        return (
          <View
            style={[
              s`px-3 py-2 rounded-2xl`,
              { backgroundColor: theme.colors.glassBackground },
            ]}
          >
            <Text style={[s`text-xs mb-1`, { color: theme.colors.textSecondary }]}>{item.label}</Text>
            <Text style={[s`text-base font-semibold`, { color: theme.colors.text }]}>{item.temp}°</Text>
            <Text style={[s`text-[10px] mt-1`, { color: theme.colors.textTertiary }]}>{visual.id}</Text>
          </View>
        );
      }}
    />
  );
}
