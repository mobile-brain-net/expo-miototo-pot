import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OnePlantView, advancePotStage, potStageLabel, usePotRow } from '../pot';
import type { PotStackParamList } from '../navigation/PotNavigator';
import { potColors } from '../theme/potColors';

type Props = NativeStackScreenProps<PotStackParamList, 'OnePlant'>;

export function OnePlantScreen({ route }: Props) {
  const insets = useSafeAreaInsets();
  const { pots } = usePotRow();
  const pot = pots.find((row) => row.id === route.params.potId) ?? pots[0];

  if (!pot) {
    return (
      <View style={styles.empty}>
        <Text style={styles.lead}>No plant on this row.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
    >
      <OnePlantView pot={pot} />
      <View style={styles.copy}>
        <Text style={styles.lead}>{pot.place}</Text>
        <Text style={styles.sub}>
          Sown {pot.sowDay}. Now {potStageLabel(pot)}. The other pots stay off this screen.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            advancePotStage(pot.id);
          }}
          style={styles.primary}
        >
          <Text style={styles.primaryLabel}>Advance this plant</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: potColors.field,
  },
  empty: {
    flex: 1,
    backgroundColor: potColors.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    paddingHorizontal: 20,
    marginTop: 8,
  },
  lead: {
    color: potColors.mark,
    fontSize: 22,
    fontWeight: '700',
  },
  sub: {
    color: potColors.accent,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  primary: {
    marginTop: 16,
    backgroundColor: potColors.accent,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryLabel: {
    color: potColors.field,
    fontSize: 17,
    fontWeight: '800',
  },
});
