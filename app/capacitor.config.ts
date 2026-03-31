import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.cicekurye.app',
  appName: 'ÇiçekKurye',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor'
  },
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: true,
    loggingBehavior: 'debug'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#2d5a27',
      showSpinner: false,
      androidSpinnerStyle: 'small',
      spinnerColor: '#ffffff'
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    },
    LocalNotifications: {
      smallIcon: 'ic_notification',
      iconColor: '#2d5a27'
    },
    GoogleAuth: {
      scopes: ['profile', 'email'],
      serverClientId: '85120295095-ct7vruvr6lrjmt1tvhs6mnkhnesdrp6t.apps.googleusercontent.com',
      androidClientId: '85120295095-8bhq6j0igi5ek9005s8jt18uuobd46o9.apps.googleusercontent.com',
      forceCodeForRefreshToken: true
    }
  }
};

export default config;
