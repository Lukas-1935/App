# 🎮 Mini-Spiele – Spielesammlung

Eine native Spielesammlung mit **React Native (Expo)**. Du kannst sie auf deinem
iPhone testen – **ohne Mac und sogar ganz ohne Computer**, nur mit iPad + iPhone
(über Expo Snack).

**6 Spiele:**

| Spiel | Beschreibung |
|-------|--------------|
| ⭕️ **Tic-Tac-Toe** | Gegen eine unbesiegbare KI (Minimax) |
| 🧠 **Memory** | Finde alle Kartenpaare in möglichst wenigen Zügen |
| 🔢 **2048** | Wische die Kacheln zusammen bis 2048 |
| 🐍 **Snake** | Wische zum Lenken, werde so lang wie möglich |
| ⚡️ **Reaktion** | Tippe, sobald es grün wird – wie schnell bist du? |
| ➗ **Kopfrechnen** | 30-Sekunden-Mathe-Sprint gegen die Uhr |

---

## 📱 Testen NUR mit iPad + iPhone (kein Computer nötig) – Expo Snack

1. **Expo Go** aus dem App Store auf dein **iPhone** laden.
2. Auf dem **iPad** im Browser **[snack.expo.dev](https://snack.expo.dev)** öffnen.
3. In Snack oben auf das Menü (⋯ bzw. „Project") tippen → **„Import git repository"**.
4. Diese Repo-Adresse einfügen und importieren:

   ```
   https://github.com/Lukas-1935/App
   ```

5. Wenn das Projekt geladen ist, rechts auf den Reiter **„My Device"** wechseln.
   Snack zeigt einen **QR-Code** – scanne ihn mit der iPhone-Kamera. Die App
   öffnet sich in **Expo Go** auf dem iPhone. 🎉

> 💡 Snack baut alles in der Cloud – dein iPad muss also nichts installieren.

---

## 💻 Alternative: Testen mit einem Computer (Mac / Windows / Linux)

```bash
git clone https://github.com/Lukas-1935/App.git
cd App
npm install
npx expo start          # bei Netzproblemen: npx expo start --tunnel
```

Dann den QR-Code mit der iPhone-Kamera scannen → Expo Go startet die App.
(iPhone und Computer im selben WLAN.)

---

## 🛠 Technik

- **Expo SDK 56** · React Native 0.85 · React 19 · TypeScript
- Nur React Native + Expo-Module (`expo-haptics`, `expo-linear-gradient`) –
  keine externen Navigations-/UI-Bibliotheken, daher läuft alles zuverlässig in
  Expo Go / Snack ohne Versionskonflikte.
- Haptisches Feedback und Wisch-Gesten (PanResponder) für 2048 und Snake.

### Projektstruktur

```
App.tsx                  # Wurzel + leichte Navigation
src/
├── theme.ts             # Farben, Abstände, Schrift
├── components/          # Geteilte UI (Button, GameShell, ResultOverlay)
├── screens/
│   └── HomeScreen.tsx   # Spiel-Übersicht (Grid)
└── games/
    ├── registry.ts      # Liste aller Spiele
    ├── TicTacToe.tsx
    ├── Memory.tsx
    ├── Game2048.tsx
    ├── Snake.tsx
    ├── Reaction.tsx
    └── QuickMath.tsx
```

### Neues Spiel hinzufügen

1. Komponente in `src/games/` anlegen, die `{ onBack }` als Props nimmt und
   `GameShell` als Rahmen verwendet.
2. In `src/games/registry.ts` eintragen (Titel, Emoji, Farbverlauf).

Fertig – das Spiel erscheint automatisch im Hauptmenü.
