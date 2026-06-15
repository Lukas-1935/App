import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, PanResponder, Dimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import GameShell from '../components/GameShell';
import ResultOverlay from '../components/ResultOverlay';
import PrimaryButton from '../components/PrimaryButton';
import { colors, spacing, radius } from '../theme';

const COLS = 15;
const ROWS = 15;
const TICK_MS = 170;

type Point = { x: number; y: number };
type Dir = 'up' | 'down' | 'left' | 'right';

const eq = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

function randomFood(snake: Point[]): Point {
  while (true) {
    const p = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
    if (!snake.some((s) => eq(s, p))) return p;
  }
}

const START: Point[] = [
  { x: 7, y: 7 },
  { x: 6, y: 7 },
  { x: 5, y: 7 },
];

export default function Snake({ onBack }: { onBack: () => void }) {
  const [snake, setSnake] = useState<Point[]>(START);
  const [food, setFood] = useState<Point>(() => randomFood(START));
  const [score, setScore] = useState(0);
  const [running, setRunning] = useState(false);
  const [over, setOver] = useState(false);

  const dir = useRef<Dir>('right');
  const pendingDir = useRef<Dir>('right');
  const snakeRef = useRef(snake);
  const foodRef = useRef(food);
  snakeRef.current = snake;
  foodRef.current = food;

  const reset = useCallback(() => {
    setSnake(START);
    setFood(randomFood(START));
    setScore(0);
    setOver(false);
    setRunning(true);
    dir.current = 'right';
    pendingDir.current = 'right';
  }, []);

  const turn = useCallback((d: Dir) => {
    const opposite: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
    // Ignore reversals into the snake's own neck.
    if (opposite[d] === dir.current) return;
    pendingDir.current = d;
  }, []);

  const step = useCallback(() => {
    dir.current = pendingDir.current;
    const cur = snakeRef.current;
    const head = cur[0];
    const delta: Record<Dir, Point> = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 },
    };
    const d = delta[dir.current];
    const newHead = { x: head.x + d.x, y: head.y + d.y };

    const hitWall = newHead.x < 0 || newHead.x >= COLS || newHead.y < 0 || newHead.y >= ROWS;
    const hitSelf = cur.some((s, i) => i < cur.length - 1 && eq(s, newHead));
    if (hitWall || hitSelf) {
      setRunning(false);
      setOver(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }

    const ate = eq(newHead, foodRef.current);
    const body = ate ? cur : cur.slice(0, -1);
    const next = [newHead, ...body];
    setSnake(next);
    snakeRef.current = next;
    if (ate) {
      setScore((s) => s + 1);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      const f = randomFood(next);
      setFood(f);
      foodRef.current = f;
    }
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(step, TICK_MS);
    return () => clearInterval(id);
  }, [running, step]);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 || Math.abs(g.dy) > 8,
        onPanResponderRelease: (_, g) => {
          if (Math.max(Math.abs(g.dx), Math.abs(g.dy)) < 16) return;
          if (Math.abs(g.dx) > Math.abs(g.dy)) turn(g.dx > 0 ? 'right' : 'left');
          else turn(g.dy > 0 ? 'down' : 'up');
        },
      }),
    [turn],
  );

  const occupied = useMemo(() => {
    const set = new Set<string>();
    snake.forEach((s) => set.add(`${s.x},${s.y}`));
    return set;
  }, [snake]);

  const headKey = `${snake[0].x},${snake[0].y}`;
  const foodKey = `${food.x},${food.y}`;

  return (
    <GameShell title="Snake" subtitle={`Punkte: ${score}  ·  Wischen zum Lenken`} onBack={onBack}>
      <View style={styles.center}>
        <View style={styles.board} {...responder.panHandlers}>
          {Array.from({ length: ROWS }).map((_, y) => (
            <View key={y} style={styles.row}>
              {Array.from({ length: COLS }).map((_, x) => {
                const key = `${x},${y}`;
                const isHead = key === headKey;
                const isBody = occupied.has(key) && !isHead;
                const isFood = key === foodKey;
                return (
                  <View
                    key={x}
                    style={[
                      styles.cell,
                      isHead && styles.head,
                      isBody && styles.body,
                      isFood && styles.food,
                    ]}
                  />
                );
              })}
            </View>
          ))}
        </View>

        {!running && !over ? (
          <PrimaryButton label="Start" onPress={reset} style={{ marginTop: spacing.xl, paddingHorizontal: spacing.xl }} />
        ) : (
          <PrimaryButton label="Neu starten" onPress={reset} variant="ghost" style={{ marginTop: spacing.xl }} />
        )}
      </View>

      <ResultOverlay
        visible={over}
        title="Game Over"
        message={`Länge: ${snake.length} · Punkte: ${score}`}
        onPrimary={reset}
      />
    </GameShell>
  );
}

const BOARD = Math.min(Dimensions.get('window').width - spacing.md * 2, 340);
const CELL = Math.floor((BOARD - 8) / COLS);
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  board: {
    width: CELL * COLS + 8,
    height: CELL * ROWS + 8,
    backgroundColor: colors.bgElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 4,
  },
  row: { flexDirection: 'row' },
  cell: { width: CELL, height: CELL, borderRadius: 2 },
  head: { backgroundColor: colors.accentSoft, borderRadius: 3 },
  body: { backgroundColor: colors.accent, borderRadius: 3 },
  food: { backgroundColor: colors.warning, borderRadius: CELL / 2 },
});
