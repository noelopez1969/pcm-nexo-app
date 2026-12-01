import { registerRootComponent } from 'expo';
import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// Ensures appropriate environment setup for Expo Go, web, or native build
registerRootComponent(App);
