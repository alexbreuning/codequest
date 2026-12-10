import { render } from 'preact';
import { Capacitor } from '@capacitor/core';
import { registerSW } from 'virtual:pwa-register';
import { App } from './app';
import { loadProgress } from './state/progress';
import './styles.css';

loadProgress().then(() => render(<App />, document.getElementById('app')!));

if (Capacitor.isNativePlatform()) {
  // Android app: every file is already inside the APK, so no service worker is needed.
  // The hardware back button goes back one screen, and closes the app on the start screen.
  import('@capacitor/app').then(({ App: NativeApp }) =>
    NativeApp.addListener('backButton', ({ canGoBack }) => (canGoBack ? history.back() : NativeApp.exitApp())),
  );
} else {
  registerSW({ immediate: true });
}
