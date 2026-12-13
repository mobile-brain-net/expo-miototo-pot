import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { hydratePotRow } from './src/pot/potStore';
import { PotNavigator } from './src/navigation/PotNavigator';
import { potColors } from './src/theme/potColors';

export default function App() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let live = true;
    hydratePotRow().finally(() => {
      if (live) {
        setOpen(true);
      }
    });
    return () => {
      live = false;
    };
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        {open ? (
          <PotNavigator />
        ) : (
          <View style={styles.boot}>
            <ActivityIndicator color={potColors.accent} />
          </View>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: potColors.field,
  },
  boot: {
    flex: 1,
    backgroundColor: potColors.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
