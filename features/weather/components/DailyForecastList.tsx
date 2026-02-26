import React, { useMemo } from "react";
import { FlatList, Text, View } from "react-native";
import { s } from "react-native-wind";
import type { OpenMeteoResponse } from "../../../lib/openMeteo/types";
import { useAtmosTheme } from "../../theme/ThemeProvider";
import { mapWmoToCondition } from "../conditionMap";

export function DailyForecastList({ data }: { data: OpenMeteoResponse }) {
  const theme = useAtmosTheme();
  const items = useMemo(() => {
    const { daily } = data;
    return daily.time.map((time, index) => {
      const date = new Date(time);
      const label = date.toLocaleDateString(undefined, {
        weekday: "short",
      });
      return {
        key: `${time}-${index}`,
        label,
        max: Math.round(daily.temperature_2m_max[index]),
        min: Math.round(daily.temperature_2m_min[index]),
        code: daily.weather_code[index],
      };
    });
  }, [data]);

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.key}
      scrollEnabled={false}
      contentContainerStyle={s`gap-3`}
      ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      renderItem={({ item }) => {
        const visual = mapWmoToCondition(item.code, theme.mode);
        return (
          <View
            style={[
              s`flex-row items-center justify-between px-3 py-2 rounded-2xl`,
              { backgroundColor: theme.colors.glassBackground },
            ]}
          >
            <Text style={[s`text-sm w-14`, { color: theme.colors.text }]}>{item.label}</Text>
            <Text style={[s`text-[10px] flex-1`, { color: theme.colors.textTertiary }]}>{visual.id}</Text>
            <Text style={[s`text-sm`, { color: theme.colors.text }]}>{item.max}°</Text>
            <Text style={[s`text-xs ml-2`, { color: theme.colors.textTertiary }]}>{item.min}°</Text>
          </View>
        );
      }}
    />
  );
}
