import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppProvider, useApp } from '@/context/app-context';
import { AuthScreen } from '@/components/auth-screen';

function AppShell() {
  const { user, ready, isDark, colors } = useApp();
  if (!ready) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}><ActivityIndicator color={colors.primary} /></View>;
  if (!user) return <AuthScreen />;
  return <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}><Stack screenOptions={{ headerShown: false }}><Stack.Screen name="(tabs)" /></Stack><StatusBar style={isDark ? 'light' : 'dark'} /></ThemeProvider>;
}

export default function RootLayout() {
  return <GestureHandlerRootView style={{ flex: 1 }}><AppProvider><AppShell /></AppProvider></GestureHandlerRootView>;
}
