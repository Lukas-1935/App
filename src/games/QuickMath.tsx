import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import GameShell from '../components/GameShell';
import ResultOverlay from '../components/ResultOverlay';
import PrimaryButton from '../components/PrimaryButton';
import { colors, spacing, font, radius } from '../theme';

const ROUND_SECONDS = 30;

type Problem = { text: string; answer: number; options: number[] };

function makeProblem(): Problem {
  const ops = ['+', '−', '×'] as const;
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a: number, b: number, answer: number;
  if (op === '×') {
    a = 2 + Math.floor(Math.random() * 11);
    b = 2 + Math.floor(Math.random() * 11);
    answer = a * b;
  } else if (op === '+') {
    a = 5 + Math.floor(Math.random() * 45);
    b = 5 + Math.floor(Math.random() * 45);
    answer = a + b;
  } else {
    a = 10 + Math.floor(Math.random() * 40);
    b = 1 + Math.floor(Math.random() * a);
    answer = a - b;
  }

  // Build three plausible wrong answers near the correct one.
  const options = new Set<number>([answer]);
  while (options.size < 4) {
    const delta = (Math.floor(Math.random() * 8) - 4) || 5;
    const wrong = answer + delta;
    if (wrong >= 0) options.add(wrong);
  }
  const shuffled = [...options].sort(() => Math.random() - 0.5);
  return { text: `${a} ${op} ${b}`, answer, options: shuffled };
}

export default function QuickMath({ onBack }: { onBack: () => void }) {
  const [problem, setProblem] = useState<Problem>(makeProblem);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [left, setLeft] = useState(ROUND_SECONDS);
  const [running, setRunning] = useState(false);
  const [over, setOver] = useState(false);
  const [flash, setFlash] = useState<'ok' | 'no' | null>(null);

  useEffect(() => {
    if (!running) return;
    if (left <= 0) {
      setRunning(false);
      setOver(true);
      setBest((b) => Math.max(b, score));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      return;
    }
    const id = setTimeout(() => setLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [running, left, score]);

  const startGame = useCallback(() => {
    setScore(0);
    setLeft(ROUND_SECONDS);
    setProblem(makeProblem());
    setOver(false);
    setRunning(true);
  }, []);

  const answer = (value: number) => {
    if (!running) return;
    if (value === problem.answer) {
      setScore((s) => s + 1);
      setFlash('ok');
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    } else {
      setLeft((t) => Math.max(0, t - 3)); // wrong answer costs time
      setFlash('no');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
    setProblem(makeProblem());
    setTimeout(() => setFlash(null), 180);
  };

  return (
    <GameShell
      title="Kopfrechnen"
      subtitle={running ? `⏱ ${left}s  ·  Punkte: ${score}` : best > 0 ? `Rekord: ${best}` : '30 Sekunden, so viele wie möglich'}
      onBack={onBack}
    >
      <View style={styles.center}>
        {!running ? (
          <View style={styles.startBox}>
            <Text style={styles.hint}>Beantworte in 30 Sekunden so viele Aufgaben wie möglich. Eine falsche Antwort kostet 3 Sekunden.</Text>
            <PrimaryButton label={best > 0 ? 'Nochmal spielen' : 'Start'} onPress={startGame} style={{ marginTop: spacing.xl, alignSelf: 'stretch' }} />
          </View>
        ) : (
          <>
            <View style={[styles.problemCard, flash === 'ok' && styles.okFlash, flash === 'no' && styles.noFlash]}>
              <Text style={styles.problem}>{problem.text}</Text>
              <Text style={styles.equals}>= ?</Text>
            </View>
            <View style={styles.options}>
              {problem.options.map((opt) => (
                <Pressable
                  key={opt}
                  onPress={() => answer(opt)}
                  style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
                >
                  <Text style={styles.optionText}>{opt}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </View>

      <ResultOverlay
        visible={over}
        title="Zeit um! ⏰"
        message={`Du hast ${score} Aufgaben gelöst.${score >= best && score > 0 ? '\nNeuer Rekord! 🏆' : ''}`}
        onPrimary={startGame}
      />
    </GameShell>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  startBox: { alignItems: 'center', paddingHorizontal: spacing.md },
  hint: { color: colors.textMuted, fontSize: font.body, textAlign: 'center', fontWeight: '600', lineHeight: 24 },
  problemCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.xl,
    minWidth: 240,
  },
  okFlash: { borderColor: colors.success, backgroundColor: 'rgba(34,197,94,0.15)' },
  noFlash: { borderColor: colors.danger, backgroundColor: 'rgba(239,68,68,0.15)' },
  problem: { color: colors.text, fontSize: 52, fontWeight: '900' },
  equals: { color: colors.textMuted, fontSize: font.heading, fontWeight: '700', marginTop: spacing.xs },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center', width: 300 },
  option: {
    width: 140,
    paddingVertical: spacing.lg,
    backgroundColor: colors.bgElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
  },
  optionPressed: { backgroundColor: colors.accent, borderColor: colors.accent },
  optionText: { color: colors.text, fontSize: font.heading, fontWeight: '800' },
});
