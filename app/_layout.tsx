// import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
// import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import theme from '@/src/global/styles/theme';
import { AppRoutes } from '@/src/routes/app.routes';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from 'styled-components';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaProvider>
      <ThemeProvider theme={theme}>
        <AppRoutes />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
