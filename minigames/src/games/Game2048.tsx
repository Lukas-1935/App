import React, { useState, useCallback, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, PanResponder, Dimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import GameShell from '../components/GameShell';
import ResultOverlay from '../components/ResultOverlay';
import PrimaryButton from '../components/PrimaryButton';
import { colors, spacing, radius } from '../theme';

const SIZE = 4;
type Grid = number[][];

const empty = (): Grid => Array.from({ length: SIZE }, () => Array(SIZE).fill(0));

function addRandom(grid: Grid): Grid {
  const cells: [number, number][] = [];
  grid.forEach((row, r) => row.forEach((v, c) => v === 0 && cells.push([r, c])));
  if (!cells.length) return grid;
  const [r, c] = cells[Math.floor(Math.random() * cells.length)];
  const next = grid.map((row) => row.slice());
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function start(): Grid {
  return addRandom(addRandom(empty()));
}

// Slide + merge a single row to the left. Returns the new row and points gained.
function slide(row: number[]): { row: number[]; gained: number } {
  const nums = row.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] === nums[i + 1]) {
      const merged = nums[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(nums[i]);
    }
  }
  while (out.length < SIZE) out.push(0);
  return { row: out, gained };
}

const rotate = (g: Grid): Grid => g[0].map((_, c) => g.map((row) => row[c]).reverse());

type Dir = 'left' | 'right' | 'up' | 'down';

function move(grid: Grid, dir: Dir): { grid: Grid; gained: number; moved: boolean } {
  let rotations = { left: 0, up: 1, right: 2, down: 3 }[dir];
  let g = grid;
  for (let i = 0; i < rotations; i++) g = rotate(g);

  let gained = 0;
  const slid = g.map((row) => {
    const res = slide(row);
    gained += res.gained;
    return res.row;
  });

  let result = slid;
  for (let i = 0; i < (4 - rotations) % 4; i++) result = rotate(result);

  const moved = JSON.stringify(result) !== JSON.stringify(grid);
  return { grid: result, gained, moved };
}

function canMove(grid: Grid): boolean {
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] === 0) return true;
      if (c < SIZE - 1 && grid[r][c] === grid[r][c + 1]) return true;
      if (r < SIZE - 1 && grid[r][c] === grid[r + 1][c]) return true;
    }
  return false;
}

const TILE_COLORS: Record<number, { bg: string; fg: string }> = {
  0: { bg: 'rgba(255,255,255,0.05)', fg: 'transparent' },
  2: { bg: '#3b3d6b', fg: '#f5f6ff' },
  4: { bg: '#494c87', fg: '#f5f6ff' },
  8: { bg: '#7c5cff', fg: '#ffffff' },
  16: { bg: '#9168ff', fg: '#ffffff' },
  32: { bg: '#a878ff', fg: '#ffffff' },
  64: { bg: '#c084fc', fg: '#1a1030' },
  128: { bg: '#f59e0b', fg: '#1a1030' },
  256: { bg: '#fbbf24', fg: '#1a1030' },
  512: { bg: '#34d399', fg: '#073026' },
  1024: { bg: '#22c55e', fg: '#06220f' },
  2048: { bg: '#ef4444', fg: '#ffffff' },
};

export default function Game2048({ onBack }: { onBack: () => void }) {
  const [grid, setGrid] = useState<Grid>(start);
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const [won, setWon] = useState(false);
  const gridRef = useRef(grid);
  gridRef.current = grid;

  const reset = useCallback(() => {
    const g = start();
    setGrid(g);
    gridRef.current = g;
    setScore(0);
    setOver(false);
    setWon(false);
  }, []);

  const doMove = useCallback((dir: Dir) => {
    const cur = gridRef.current;
    const { grid: moved, gained, moved: didMove } = move(cur, dir);
    if (!didMove) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const withNew = addRandom(moved);
    setGrid(withNew);
    gridRef.current = withNew;
    if (gained) setScore((s) => s + gained);
    if (!won && withNew.some((row) => row.includes(2048))) {
      setWon(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    if (!canMove(withNew)) setOver(true);
  }, [won]);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 || Math.abs(g.dy) > 12,
        onPanResponderRelease: (_, g) => {
          const { dx, dy } = g;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) doMove(dx > 0 ? 'right' : 'left');
          else doMove(dy > 0 ? 'down' : 'up');
        },
      }),
    [doMove],
  );

  return (
    <GameShell title="2048" subtitle={`Punkte: ${score}  ·  Wischen zum Spielen`} onBack={onBack}>
      <View style={styles.center}>
        <View style={styles.boardWrap} {...responder.panHandlers}>
          <View style={styles.board}>
            {grid.map((row, r) =>
              row.map((v, c) => {
                const t = TILE_COLORS[v] ?? TILE_COLORS[2048];
                return (
                  <View key={`${r}-${c}`} style={[styles.tile, { backgroundColor: t.bg }]}>
                    {v ? <Text style={[styles.tileText, { color: t.fg, fontSize: v >= 1024 ? 24 : 30 }]}>{v}</Text> : null}
                  </View>
                );
              }),
            )}
          </View>
        </View>
        <PrimaryButton label="Neues Spiel" onPress={reset} variant="ghost" style={{ marginTop: spacing.xl }} />
      </View>

      <ResultOverlay
        visible={over || won}
        title={won ? '2048 erreicht! 🏆' : 'Game Over'}
        message={won ? `Punkte: ${score}. Weiter geht's mit Neues Spiel.` : `Keine Züge mehr. Punkte: ${score}`}
        onPrimary={reset}
      />
    </GameShell>
  );
}

const W = Math.min(Dimensions.get('window').width - spacing.md * 2, 360);
const PAD = spacing.sm;
const TILE = (W - PAD * (SIZE + 1)) / SIZE;
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  boardWrap: { borderRadius: radius.md, overflow: 'hidden' },
  board: {
    width: W,
    height: W,
    backgroundColor: colors.cardBorder,
    borderRadius: radius.md,
    padding: PAD,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: PAD,
  },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileText: { fontWeight: '900' },
});
