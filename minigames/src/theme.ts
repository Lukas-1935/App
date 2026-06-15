// Central design tokens for the whole app.
// Keeping colours and spacing in one place makes the games feel consistent.

export const colors = {
  bg: '#0f1020',
  bgElevated: '#1b1d33',
  card: '#23254a',
  cardBorder: '#34376b',
  text: '#f5f6ff',
  textMuted: '#9aa0c7',
  accent: '#7c5cff',
  accentSoft: '#a78bfa',
  success: '#22c55e',
  danger: '#ef4444',
  warning: '#f59e0b',
  white: '#ffffff',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
};

export const font = {
  title: 34,
  heading: 24,
  body: 16,
  small: 13,
};

// A distinct gradient + emoji per game so the home grid reads at a glance.
export type GameTheme = {
  gradient: [string, string];
  emoji: string;
};
