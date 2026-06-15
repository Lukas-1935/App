import React, { useState, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet } from 'react-native';
import HomeScreen from './src/screens/HomeScreen';
import { GameEntry } from './src/games/registry';
import { colors } from './src/theme';

// Lightweight navigation: we either show the home grid or one active game.
// Keeping it dependency-free means nothing can break version compatibility in
// Expo Go — the whole app runs from the bundled React Native + Expo modules.
export default function App() {
  const [active, setActive] = useState<GameEntry | null>(null);

  const goHome = useCallback(() => setActive(null), []);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {active ? (
        <active.component onBack={goHome} />
      ) : (
        <HomeScreen onSelect={setActive} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
});
