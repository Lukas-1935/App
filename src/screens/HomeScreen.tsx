import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { GAMES, GameEntry } from '../games/registry';
import { colors, spacing, font, radius } from '../theme';

type Props = { onSelect: (game: GameEntry) => void };

export default function HomeScreen({ onSelect }: Props) {
  const press = (game: GameEntry) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    onSelect(game);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>MINI-SPIELE</Text>
        <Text style={styles.title}>Spielesammlung</Text>
        <Text style={styles.subtitle}>{GAMES.length} Spiele · Wähle ein Spiel zum Loslegen</Text>

        <View style={styles.grid}>
          {GAMES.map((game) => (
            <Pressable
              key={game.id}
              onPress={() => press(game)}
              style={({ pressed }) => [styles.cardWrap, pressed && styles.cardPressed]}
            >
              <LinearGradient colors={game.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
                <Text style={styles.emoji}>{game.emoji}</Text>
                <Text style={styles.cardTitle}>{game.title}</Text>
                <Text style={styles.cardTag} numberOfLines={2}>{game.tagline}</Text>
              </LinearGradient>
            </Pressable>
          ))}
        </View>

        <Text style={styles.footer}>Viel Spaß! 🎮</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const COL_GAP = spacing.md;
const CARD_W = (Dimensions.get('window').width - spacing.md * 2 - COL_GAP) / 2;
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  kicker: { color: colors.accentSoft, fontSize: font.small, fontWeight: '800', letterSpacing: 2, marginTop: spacing.md },
  title: { color: colors.text, fontSize: font.title, fontWeight: '900', marginTop: spacing.xs },
  subtitle: { color: colors.textMuted, fontSize: font.body, fontWeight: '600', marginTop: spacing.xs, marginBottom: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: COL_GAP },
  cardWrap: { width: CARD_W, borderRadius: radius.lg, overflow: 'hidden' },
  cardPressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  card: { height: CARD_W * 1.05, padding: spacing.md, justifyContent: 'flex-end', borderRadius: radius.lg },
  emoji: { fontSize: 40, position: 'absolute', top: spacing.md, left: spacing.md },
  cardTitle: { color: colors.white, fontSize: font.heading, fontWeight: '900' },
  cardTag: { color: 'rgba(255,255,255,0.9)', fontSize: font.small, fontWeight: '600', marginTop: 2 },
  footer: { color: colors.textMuted, fontSize: font.body, fontWeight: '700', textAlign: 'center', marginTop: spacing.xl },
});
