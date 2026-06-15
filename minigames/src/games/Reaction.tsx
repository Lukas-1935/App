import React, { useState, useRef, useCallback, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import GameShell from '../components/GameShell';
import { colors, spacing, font, radius } from '../theme';

type Phase = 'idle' | 'waiting' | 'ready' | 'result' | 'tooSoon';

export default function Reaction({ onBack }: { onBack: () => void }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [time, setTime] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const startAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(() => () => clear(), []);

  const arm = useCallback(() => {
    setPhase('waiting');
    clear();
    const delay = 1200 + Math.random() * 2500;
    timer.current = setTimeout(() => {
      setPhase('ready');
      startAt.current = Date.now();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }, delay);
  }, []);

  const onPress = () => {
    if (phase === 'idle' || phase === 'result' || phase === 'tooSoon') {
      arm();
      return;
    }
    if (phase === 'waiting') {
      // Tapped before the green light.
      clear();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setPhase('tooSoon');
      return;
    }
    if (phase === 'ready') {
      const ms = Date.now() - startAt.current;
      setTime(ms);
      setBest((b) => (b === null ? ms : Math.min(b, ms)));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setPhase('result');
    }
  };

  const config = {
    idle: { bg: colors.card, title: 'Tippe zum Starten', sub: 'Warte auf Grün, dann so schnell wie möglich tippen.' },
    waiting: { bg: colors.danger, title: 'Warte…', sub: 'Noch nicht! Warte auf Grün.' },
    ready: { bg: colors.success, title: 'JETZT!', sub: 'Tippen!' },
    result: { bg: colors.accent, title: `${time} ms`, sub: 'Tippe für den nächsten Versuch.' },
    tooSoon: { bg: colors.warning, title: 'Zu früh! 😅', sub: 'Tippe, um es nochmal zu versuchen.' },
  }[phase];

  return (
    <GameShell
      title="Reaktion"
      subtitle={best !== null ? `Bestzeit: ${best} ms` : 'Wie schnell bist du?'}
      onBack={onBack}
    >
      <Pressable onPress={onPress} style={[styles.zone, { backgroundColor: config.bg }]}>
        <Text style={styles.big}>{config.title}</Text>
        <Text style={styles.sub}>{config.sub}</Text>
      </Pressable>
    </GameShell>
  );
}

const styles = StyleSheet.create({
  zone: {
    flex: 1,
    borderRadius: radius.lg,
    marginVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  big: { color: colors.white, fontSize: 44, fontWeight: '900', textAlign: 'center' },
  sub: { color: 'rgba(255,255,255,0.85)', fontSize: font.body, fontWeight: '600', marginTop: spacing.md, textAlign: 'center' },
});
