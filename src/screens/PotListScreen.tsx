import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { potStageLabel, usePotRow } from '../pot';
import { potColors } from '../theme/potColors';

export function PotListScreen() {
  const insets = useSafeAreaInsets();
  const { pots } = usePotRow();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 28 }]}
    >
      <Text style={styles.lead}>Sow day and stage</Text>
      <Text style={styles.sub}>
        Each pot was already sown. This list does not add a pot. It names the day and the shape of that plant.
      </Text>
      {pots.map((pot) => (
        <View key={pot.id} style={styles.card}>
          <View style={styles.dot} />
          <View style={styles.copy}>
            <Text style={styles.place}>{pot.place}</Text>
            <Text style={styles.meta}>Sown {pot.sowDay}</Text>
            <Text style={styles.meta}>{potStageLabel(pot)}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: potColors.field,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  lead: {
    color: potColors.mark,
    fontSize: 24,
    fontWeight: '700',
  },
  sub: {
    color: potColors.accent,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 18,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'rgba(255,106,0,0.08)',
    borderColor: 'rgba(255,106,0,0.4)',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 10,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: potColors.accent,
  },
  copy: {
    flex: 1,
  },
  place: {
    color: potColors.mark,
    fontSize: 18,
    fontWeight: '700',
  },
  meta: {
    color: potColors.accent,
    fontSize: 14,
    marginTop: 2,
  },
});
