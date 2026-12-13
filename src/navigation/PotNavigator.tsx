import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { OnePlantScreen } from '../screens/OnePlantScreen';
import { PotListScreen } from '../screens/PotListScreen';
import { PotRecordScreen } from '../screens/PotRecordScreen';
import { PotRowScreen } from '../screens/PotRowScreen';
import { potColors } from '../theme/potColors';

export type PotStackParamList = {
  PotRow: undefined;
  PotList: undefined;
  OnePlant: { potId: string };
  PotRecord: undefined;
};

const Stack = createNativeStackNavigator<PotStackParamList>();

const potTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: potColors.field,
    card: potColors.field,
    primary: potColors.accent,
    text: potColors.mark,
    border: potColors.accent,
    notification: potColors.accent,
  },
};

export function PotNavigator() {
  return (
    <NavigationContainer theme={potTheme}>
      <Stack.Navigator
        initialRouteName="PotRow"
        screenOptions={{
          headerStyle: { backgroundColor: potColors.field },
          headerTintColor: potColors.mark,
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: potColors.field },
        }}
      >
        <Stack.Screen
          name="PotRow"
          component={PotRowScreen}
          options={{ title: 'Miototo pot row' }}
        />
        <Stack.Screen name="PotList" component={PotListScreen} options={{ title: 'Pots' }} />
        <Stack.Screen name="OnePlant" component={OnePlantScreen} options={{ title: 'One plant' }} />
        <Stack.Screen name="PotRecord" component={PotRecordScreen} options={{ title: 'Sowing record' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
