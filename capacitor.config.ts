import type { CapacitorConfig } from '@capacitor/cli';

// Wraps the built web app (dist/) as a native Android app. See README → "Android app (APK)".
const config: CapacitorConfig = {
  appId: 'com.codequest.app',
  appName: 'CodeQuest',
  webDir: 'dist',
  backgroundColor: '#14121f',
  plugins: {
    // Light status/navigation bar icons on the app's dark background
    SystemBars: { style: 'DARK', initialViewportFitValueHint: 'cover' },
  },
};

export default config;
