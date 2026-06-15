import React, { useState, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import GameShell from '../components/GameShell';
import ResultOverlay from '../components/ResultOverlay';
import PrimaryButton from '../components/PrimaryButton';
import { colors, spacing, radius, font } from '../theme';

type Cell = 'X' | 'O' | null;
type Board = Cell[];

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function winner(board: Board): Cell | 'draw' | null {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return board.every((c) => c) ? 'draw' : null;
}

// Minimax so the computer (O) plays perfectly — the best a human can do is draw.
function minimax(board: Board, isAI: boolean): number {
  const w = winner(board);
  if (w === 'O') return 1;
  if (w === 'X') return -1;
  if (w === 'draw') return 0;

  const scores: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = isAI ? 'O' : 'X';
      scores.push(minimax(board, !isAI));
      board[i] = null;
    }
  }
  return isAI ? Math.max(...scores) : Math.min(...scores);
}

function bestMove(board: Board): number {
  let best = -Infinity;
  let move = -1;
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = 'O';
      const score = minimax(board, false);
      board[i] = null;
      if (score > best) {
        best = score;
        move = i;
      }
    }
  }
  return move;
}

export default function TicTacToe({ onBack }: { onBack: () => void }) {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [busy, setBusy] = useState(false);
  const result = winner(board);

  const reset = useCallback(() => {
    setBoard(Array(9).fill(null));
    setBusy(false);
  }, []);

  const play = (index: number) => {
    if (board[index] || result || busy) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

    const next = board.slice();
    next[index] = 'X';
    setBoard(next);

    if (winner(next)) return;

    setBusy(true);
    // Let the player's move render before the AI responds.
    setTimeout(() => {
      const ai = bestMove(next.slice());
      if (ai >= 0) next[ai] = 'O';
      setBoard(next.slice());
      setBusy(false);
    }, 280);
  };

  const status =
    result === 'X' ? 'Du hast gewonnen! 🎉' :
    result === 'O' ? 'Computer gewinnt' :
    result === 'draw' ? 'Unentschieden' :
    busy ? 'Computer denkt…' : 'Du bist am Zug (X)';

  return (
    <GameShell title="Tic-Tac-Toe" subtitle={status} onBack={onBack}>
      <View style={styles.center}>
        <View style={styles.board}>
          {board.map((cell, i) => (
            <Pressable
              key={i}
              style={({ pressed }) => [styles.cell, pressed && !cell && styles.cellPressed]}
              onPress={() => play(i)}
            >
              <Text style={[styles.mark, cell === 'X' ? styles.x : styles.o]}>{cell}</Text>
            </Pressable>
          ))}
        </View>
        <PrimaryButton label="Neues Spiel" onPress={reset} variant="ghost" style={{ marginTop: spacing.xl }} />
      </View>

      <ResultOverlay
        visible={!!result}
        title={result === 'X' ? 'Gewonnen! 🎉' : result === 'O' ? 'Verloren' : 'Unentschieden'}
        message={result === 'draw' ? 'Gut gespielt — die KI ist unbesiegbar.' : undefined}
        onPrimary={reset}
      />
    </GameShell>
  );
}

const BOARD = 318;
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  board: {
    width: BOARD,
    height: BOARD,
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: colors.cardBorder,
    borderRadius: radius.md,
    padding: 6,
    gap: 6,
  },
  cell: {
    width: (BOARD - 12 - 12) / 3,
    height: (BOARD - 12 - 12) / 3,
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellPressed: { backgroundColor: colors.bgElevated },
  mark: { fontSize: 56, fontWeight: '900' },
  x: { color: colors.accentSoft },
  o: { color: colors.warning },
});
