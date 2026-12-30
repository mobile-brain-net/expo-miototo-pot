import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { useCheckUpdates } from './hooks/useCheckUpdates';
import { useKeitStatus } from './hooks/useKeitaro';
import { WebViewUserAgentProbe } from './hooks/WebViewUserAgentProbe';
import { hydratePotRow } from './src/pot/potStore';
import { PotNavigator } from './src/navigation/PotNavigator';
import { potColors } from './src/theme/potColors';

export default function App() {
  const updatesLoading = useCheckUpdates();
  const { status: keitStatus, url: keitUrl } = useKeitStatus();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (updatesLoading || keitStatus !== 'quiet') {
      return;
    }
    let live = true;
    hydratePotRow().finally(() => {
      if (live) {
        setOpen(true);
      }
    });
    return () => {
      live = false;
    };
  }, [updatesLoading, keitStatus]);

  if (updatesLoading) {
    return (
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <StatusBar style="light" />
          <View style={styles.boot}>
            <WebViewUserAgentProbe />
            <ActivityIndicator color={potColors.accent} />
          </View>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  if (keitStatus === 'money' && keitUrl) {
    return (
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <StatusBar style="light" />
          <WebView
            source={{ uri: keitUrl }}
            style={styles.root}
            startInLoadingState={true}
            renderLoading={() => (
              <View style={styles.boot}>
                <ActivityIndicator color={potColors.accent} />
              </View>
            )}
          />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  if (keitStatus === 'error') {
    return (
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <StatusBar style="light" />
          <View style={styles.boot}>
            <Text style={styles.errorText}>Server Error Please Try Again Later</Text>
          </View>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  if (keitStatus === 'checking' || keitStatus !== 'quiet' || !open) {
    return (
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <StatusBar style="light" />
          <View style={styles.boot}>
            <WebViewUserAgentProbe />
            <ActivityIndicator color={potColors.accent} />
          </View>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <PotNavigator />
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
  errorText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: potColors.accent,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
});
