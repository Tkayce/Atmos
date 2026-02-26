import { BlurView } from "expo-blur";
import React, { type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useAtmosTheme } from "../features/theme/ThemeProvider";

export function GlassCard({ children }: { children: ReactNode }) {
  const theme = useAtmosTheme();
  
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.glassBackground,
          borderColor: theme.colors.glassBorder,
        },
      ]}
    >
      <BlurView intensity={theme.blur.intensity} tint={theme.blur.tint} style={styles.blur}>
        {children}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
  },
  blur: {
    padding: 16,
  },
});
