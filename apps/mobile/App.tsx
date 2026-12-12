import React from 'react';
import { StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useTheme } from './src/hooks/useAppPreferences';

function AppShell() {
  const { tokens } = useTheme();
  return (
    <>
      <StatusBar
        barStyle={tokens.scheme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={tokens.bgCanvas}
      />
      <RootNavigator />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppShell />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
