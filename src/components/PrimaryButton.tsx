import React from 'react';
import { Pressable, Text, StyleSheet, ViewStyle, GestureResponderEvent } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, radius, spacing, font } from '../theme';

type Props = {
  label: string;
  onPress: (e: GestureResponderEvent) => void;
  variant?: 'solid' | 'ghost';
  style?: ViewStyle;
};

export default function PrimaryButton({ label, onPress, variant = 'solid', style }: Props) {
  const handlePress = (e: GestureResponderEvent) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress(e);
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.base,
        variant === 'solid' ? styles.solid : styles.ghost,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text style={[styles.label, variant === 'ghost' && styles.ghostLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  solid: {
    backgroundColor: colors.accent,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
  label: {
    color: colors.white,
    fontSize: font.body,
    fontWeight: '700',
  },
  ghostLabel: {
    color: colors.text,
  },
});
