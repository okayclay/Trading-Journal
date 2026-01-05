import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useEffect } from 'react';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  const[fontsLoaded] = useFonts({
    'Regular': require('../../assets/fonts/PlayfairDisplay-Regular.ttf'),
    'Bold': require('../../assets/fonts/PlayfairDisplay-Bold.ttf'),
    'Italic': require('../../assets/fonts/PlayfairDisplay-Italic.ttf'),
    'BoldItalic': require('../../assets/fonts/PlayfairDisplay-BoldItalic.ttf'),
  });

// Hide the splash screen once fonts are loaded
  useEffect(() => {
    if(fontsLoaded)
    {
      console.log("Fonts Loaded");
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  // While fonts are loading, return null to keep the splash screen visible
  if (!fontsLoaded) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen name="not-found" options={{ title: 'Not Found' }} />
        <Stack.Screen name="dashboard" options={{ title: 'Dashboard' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
