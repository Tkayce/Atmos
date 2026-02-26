import { LinearGradient } from "expo-linear-gradient";
import React, { type ReactNode } from "react";
import { StyleSheet } from "react-native";

export function GradientBackground({
  colors,
  children,
}: {
  colors: [string, string];
  children: ReactNode;
}) {
  return (
    <LinearGradient colors={colors} style={styles.root}>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
