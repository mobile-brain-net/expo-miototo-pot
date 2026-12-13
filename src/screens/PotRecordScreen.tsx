import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

import { renderPotRecordPage, usePotRow } from '../pot';
import { potColors } from '../theme/potColors';

export function PotRecordScreen() {
  const { pots, advances } = usePotRow();
  const html = renderPotRecordPage({ pots, advances });

  return (
    <WebView
      source={{ html }}
      originWhitelist={['about:blank']}
      javaScriptEnabled={false}
      domStorageEnabled={false}
      setSupportMultipleWindows={false}
      allowFileAccess={false}
      onShouldStartLoadWithRequest={(request) => request.url === 'about:blank'}
      style={styles.page}
    />
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: potColors.field,
  },
});
