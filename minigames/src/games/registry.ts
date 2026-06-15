import React from 'react';
import TicTacToe from './TicTacToe';
import Memory from './Memory';
import Game2048 from './Game2048';
import Snake from './Snake';
import Reaction from './Reaction';
import QuickMath from './QuickMath';

export type GameProps = { onBack: () => void };

export type GameEntry = {
  id: string;
  title: string;
  tagline: string;
  emoji: string;
  gradient: [string, string];
  component: React.ComponentType<GameProps>;
};

// Single source of truth for the home grid and the router.
export const GAMES: GameEntry[] = [
  {
    id: 'tictactoe',
    title: 'Tic-Tac-Toe',
    tagline: 'Gegen die unbesiegbare KI',
    emoji: '⭕️',
    gradient: ['#7c5cff', '#a78bfa'],
    component: TicTacToe,
  },
  {
    id: 'memory',
    title: 'Memory',
    tagline: 'Finde alle Paare',
    emoji: '🧠',
    gradient: ['#06b6d4', '#3b82f6'],
    component: Memory,
  },
  {
    id: '2048',
    title: '2048',
    tagline: 'Wische & kombiniere',
    emoji: '🔢',
    gradient: ['#f59e0b', '#ef4444'],
    component: Game2048,
  },
  {
    id: 'snake',
    title: 'Snake',
    tagline: 'Werde so lang wie möglich',
    emoji: '🐍',
    gradient: ['#22c55e', '#15803d'],
    component: Snake,
  },
  {
    id: 'reaction',
    title: 'Reaktion',
    tagline: 'Teste deine Reflexe',
    emoji: '⚡️',
    gradient: ['#ec4899', '#8b5cf6'],
    component: Reaction,
  },
  {
    id: 'quickmath',
    title: 'Kopfrechnen',
    tagline: '30 Sekunden Mathe-Sprint',
    emoji: '➗',
    gradient: ['#14b8a6', '#0ea5e9'],
    component: QuickMath,
  },
];
