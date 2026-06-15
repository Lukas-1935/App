import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately.
registerRootComponent(App);

// Expo Snack renders the entry file's default export, so expose App here too.
// This keeps the project working both via `expo start` and in Snack.
export default App;
