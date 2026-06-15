import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, spacing, font, radius } from '../theme';

type Props = {
  title: string;
  subtitle?: string;
  onBack: () => void;
  scroll?: boolean;
  children: React.ReactNode;
};

// Shared frame for every game: a back button, title and an optional subtitle
// (great spot for the score / status line). Keeps each game file focused on
// the actual gameplay instead of chrome.
export default function GameShell({ title, subtitle, onBack, scroll, children }: Props) {
  const handleBack = () => {
    Haptics.selectionAsync().catch(() => {});
    onBack();
  };

  const body = <View style={styles.body}>{children}</View>;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={handleBack} hitSlop={12} style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}>
          <Text style={styles.backText}>‹ Menü</Text>
        </Pressable>
        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
        </View>
        <View style={styles.backBtnSpacer} />
      </View>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scrollContent}>{body}</ScrollView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  backBtn: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    minWidth: 72,
  },
  backBtnSpacer: {
    minWidth: 72,
  },
  pressed: {
    opacity: 0.6,
  },
  backText: {
    color: colors.accentSoft,
    fontSize: font.body,
    fontWeight: '700',
  },
  titleWrap: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: font.heading,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: font.small,
    marginTop: 2,
    fontWeight: '600',
  },
  body: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
  },
});
