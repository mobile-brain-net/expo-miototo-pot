import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PotRowView, advancePotStage, potStageLabel, restoreSownPots, usePotRow } from '../pot';
import type { PotStackParamList } from '../navigation/PotNavigator';
import { potColors } from '../theme/potColors';

type Props = NativeStackScreenProps<PotStackParamList, 'PotRow'>;

export function PotRowScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { pots } = usePotRow();
  const [selectedId, setSelectedId] = useState<string | null>(pots[0]?.id ?? null);
  const [notice, setNotice] = useState<string | null>(null);
  const selected = pots.find((pot) => pot.id === selectedId) ?? pots[0] ?? null;

  function onAdvance() {
    if (!selected) {
      setNotice('Choose a pot on the shelf.');
      return;
    }
    const result = advancePotStage(selected.id);
    if (!result) {
      setNotice('That pot is not on the row.');
      return;
    }
    if (result.leafOpen && result.toStage === 'leaf') {
      setNotice(`${result.place}: the leaf opened a second blade. The other pots stayed.`);
      return;
    }
    setNotice(`${result.place} moved to ${result.toStage}. The other two pots stayed as they were.`);
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
    >
      <PotRowView pots={pots} selectedId={selected?.id ?? null} />
      <View style={styles.content}>
        <Text style={styles.count}>Three pots, already sown</Text>
        <Text style={styles.notice}>
          {notice ??
            'Advance one pot. Only that plant changes shape. The row does not take another pot.'}
        </Text>

        <Text style={styles.choiceLabel}>Pot to advance</Text>
        <View style={styles.choices}>
          {pots.map((pot) => {
            const on = pot.id === selected?.id;
            return (
              <Pressable
                key={pot.id}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => setSelectedId(pot.id)}
                style={[styles.choice, on ? styles.choiceOn : styles.choiceOff]}
              >
                <Text style={[styles.choiceText, on ? styles.choiceTextOn : styles.choiceTextOff]}>
                  {pot.place}
                </Text>
                <Text style={[styles.choiceSub, on ? styles.choiceSubOn : null]}>{potStageLabel(pot)}</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable accessibilityRole="button" onPress={onAdvance} style={styles.primary}>
          <Text style={styles.primaryLabel}>Advance this plant</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            restoreSownPots();
            setNotice('Back to seed, shoot, and leaf as sown.');
          }}
          style={styles.ghost}
        >
          <Text style={styles.ghostLabel}>Return to sown stages</Text>
        </Pressable>

        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('PotList')} style={styles.link}>
          <Text style={styles.linkLabel}>Pots — sow day and stage</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (selected) {
              navigation.navigate('OnePlant', { potId: selected.id });
            }
          }}
          style={styles.link}
        >
          <Text style={styles.linkLabel}>One plant, full screen</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('PotRecord')} style={styles.link}>
          <Text style={styles.linkLabel}>Sowing record</Text>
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
  content: {
    paddingHorizontal: 20,
    marginTop: 4,
  },
  count: {
    color: potColors.mark,
    fontSize: 22,
    fontWeight: '700',
  },
  notice: {
    color: potColors.accent,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  choiceLabel: {
    color: potColors.mark,
    fontSize: 13,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginTop: 20,
    marginBottom: 8,
  },
  choices: {
    gap: 8,
  },
  choice: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  choiceOn: {
    backgroundColor: potColors.accent,
    borderColor: potColors.accent,
  },
  choiceOff: {
    backgroundColor: 'rgba(255,106,0,0.08)',
    borderColor: 'rgba(255,106,0,0.4)',
  },
  choiceText: {
    fontSize: 17,
    fontWeight: '700',
  },
  choiceTextOn: {
    color: potColors.field,
  },
  choiceTextOff: {
    color: potColors.mark,
  },
  choiceSub: {
    marginTop: 2,
    fontSize: 13,
    color: potColors.accent,
  },
  choiceSubOn: {
    color: potColors.field,
    opacity: 0.9,
  },
  primary: {
    marginTop: 18,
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
  ghost: {
    marginTop: 10,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,106,0,0.45)',
  },
  ghostLabel: {
    color: potColors.accent,
    fontSize: 15,
    fontWeight: '700',
  },
  link: {
    marginTop: 8,
    paddingVertical: 10,
  },
  linkLabel: {
    color: potColors.mark,
    fontSize: 16,
    textDecorationLine: 'underline',
  },
});
