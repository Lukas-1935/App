# 🎮 Mini-Spiele – Spielesammlung

Eine native Spielesammlung mit **React Native (Expo)**, die du direkt auf deinem
iPhone testen kannst – ganz ohne Mac oder Xcode.

Die App enthält **6 Spiele**:

| Spiel | Beschreibung |
|-------|--------------|
| ⭕️ **Tic-Tac-Toe** | Gegen eine unbesiegbare KI (Minimax) |
| 🧠 **Memory** | Finde alle Kartenpaare in möglichst wenigen Zügen |
| 🔢 **2048** | Wische die Kacheln zusammen bis 2048 |
| 🐍 **Snake** | Wische zum Lenken, werde so lang wie möglich |
| ⚡️ **Reaktion** | Tippe, sobald es grün wird – wie schnell bist du? |
| ➗ **Kopfrechnen** | 30-Sekunden-Mathe-Sprint gegen die Uhr |

Der gesamte App-Code liegt im Ordner [`minigames/`](./minigames).

---

## 📱 Auf dem iPhone testen (Expo Go)

So spielst du die App auf deinem echten iPhone:

1. **Expo Go installieren** – lade die kostenlose App **„Expo Go"** aus dem
   App Store auf dein iPhone.

2. **Projekt holen** – auf deinem Computer (Mac, Windows oder Linux):

   ```bash
   git clone <dieses-repo>
   cd App/minigames
   npm install
   ```

3. **Entwicklungsserver starten**:

   ```bash
   npx expo start
   ```

4. **QR-Code scannen** – im Terminal erscheint ein QR-Code. Scanne ihn mit der
   iPhone-Kamera (oder direkt aus der Expo-Go-App). Die App lädt und startet auf
   deinem Telefon. 🎉

   > 💡 iPhone und Computer müssen im **selben WLAN** sein. Falls das nicht geht,
   > starte mit `npx expo start --tunnel` (Tunnel funktioniert auch über
   > unterschiedliche Netze, ist aber etwas langsamer).

Änderungen am Code erscheinen dank Hot-Reload sofort auf dem iPhone.

---

## 🛠 Technik

- **Expo SDK 56** · React Native 0.85 · React 19 · TypeScript
- Keine externen Navigations- oder UI-Bibliotheken – nur React Native +
  Expo-Module (`expo-haptics`, `expo-linear-gradient`). Dadurch läuft alles
  zuverlässig in **Expo Go**, ohne Versionskonflikte.
- Haptisches Feedback bei jeder Interaktion.
- Wisch-Gesten (PanResponder) für 2048 und Snake.

### Projektstruktur

```
minigames/
├── App.tsx                  # Wurzel + leichte Navigation
├── src/
│   ├── theme.ts             # Farben, Abstände, Schrift
│   ├── components/          # Geteilte UI (Button, GameShell, ResultOverlay)
│   ├── screens/
│   │   └── HomeScreen.tsx   # Spiel-Übersicht (Grid)
│   └── games/
│       ├── registry.ts      # Liste aller Spiele
│       ├── TicTacToe.tsx
│       ├── Memory.tsx
│       ├── Game2048.tsx
│       ├── Snake.tsx
│       ├── Reaction.tsx
│       └── QuickMath.tsx
```

### Neues Spiel hinzufügen

1. Lege eine Komponente in `src/games/` an, die `{ onBack }` als Props nimmt und
   `GameShell` als Rahmen verwendet.
2. Trage sie in `src/games/registry.ts` ein (Titel, Emoji, Farbverlauf).

Fertig – es taucht automatisch im Hauptmenü auf.
