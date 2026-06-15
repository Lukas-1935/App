import React, { useState, useCallback, useRef } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import GameShell from '../components/GameShell';
import ResultOverlay from '../components/ResultOverlay';
import PrimaryButton from '../components/PrimaryButton';
import { colors, spacing, radius, font } from '../theme';

const EMOJIS = ['🐶', '🐱', '🦊', '🐼', '🦁', '🐸', '🐵', '🐯'];

type Card = { id: number; emoji: string; flipped: boolean; matched: boolean };

function buildDeck(): Card[] {
  const pairs = [...EMOJIS, ...EMOJIS];
  // Fisher–Yates shuffle.
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  return pairs.map((emoji, id) => ({ id, emoji, flipped: false, matched: false }));
}

export default function Memory({ onBack }: { onBack: () => void }) {
  const [cards, setCards] = useState<Card[]>(buildDeck);
  const [moves, setMoves] = useState(0);
  const lock = useRef(false);

  const matchedCount = cards.filter((c) => c.matched).length;
  const won = matchedCount === cards.length;

  const reset = useCallback(() => {
    setCards(buildDeck());
    setMoves(0);
    lock.current = false;
  }, []);

  const flip = (card: Card) => {
    if (lock.current || card.flipped || card.matched) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    const flippedNow = cards.filter((c) => c.flipped && !c.matched);
    const next = cards.map((c) => (c.id === card.id ? { ...c, flipped: true } : c));
    setCards(next);

    if (flippedNow.length === 1) {
      setMoves((m) => m + 1);
      const first = flippedNow[0];
      if (first.emoji === card.emoji) {
        // Match — mark both as matched.
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setTimeout(() => {
          setCards((cur) =>
            cur.map((c) => (c.emoji === card.emoji ? { ...c, matched: true } : c)),
          );
        }, 250);
      } else {
        // Miss — flip both back after a short look.
        lock.current = true;
        setTimeout(() => {
          setCards((cur) =>
            cur.map((c) => (!c.matched ? { ...c, flipped: false } : c)),
          );
          lock.current = false;
        }, 700);
      }
    }
  };

  return (
    <GameShell
      title="Memory"
      subtitle={won ? `Geschafft in ${moves} Zügen!` : `Züge: ${moves} · Paare: ${matchedCount / 2}/${EMOJIS.length}`}
      onBack={onBack}
    >
      <View style={styles.center}>
        <View style={styles.grid}>
          {cards.map((card) => {
            const show = card.flipped || card.matched;
            return (
              <Pressable key={card.id} onPress={() => flip(card)} style={({ pressed }) => [
                styles.card,
                show ? styles.cardUp : styles.cardDown,
                card.matched && styles.cardMatched,
                pressed && !show && styles.cardPressed,
              ]}>
                <Text style={styles.emoji}>{show ? card.emoji : '❓'}</Text>
              </Pressable>
            );
          })}
        </View>
        <PrimaryButton label="Neu mischen" onPress={reset} variant="ghost" style={{ marginTop: spacing.xl }} />
      </View>

      <ResultOverlay
        visible={won}
        title="Alle Paare gefunden! 🎉"
        message={`Du hast nur ${moves} Züge gebraucht.`}
        onPrimary={reset}
      />
    </GameShell>
  );
}

const GRID = 332;
const CARD = (GRID - 3 * spacing.sm) / 4;
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  grid: {
    width: GRID,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  card: {
    width: CARD,
    height: CARD,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardDown: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.cardBorder },
  cardUp: { backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.accent },
  cardMatched: { backgroundColor: 'rgba(34,197,94,0.18)', borderColor: colors.success },
  cardPressed: { opacity: 0.7 },
  emoji: { fontSize: 34 },
});
