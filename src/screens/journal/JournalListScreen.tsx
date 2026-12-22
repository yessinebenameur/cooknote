import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton, AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type {
  JournalStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = CompositeScreenProps<
  NativeStackScreenProps<JournalStackParamList, 'JournalList'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function JournalListScreen({ navigation }: Props) {
  const { theme } = useTheme();

  return (
    <AppLayout
      title="Carnet"
      subtitle="Historique de vos plats cuisinés."
      edges={['bottom', 'left', 'right']}>
      <View style={[styles.actions, { gap: theme.spacing.md }]}>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Écran temporaire prêt pour la navigation.
        </AppText>
        <AppButton
          title="Nouvelle entrée"
          onPress={() => navigation.navigate('JournalForm', {})}
        />
        <AppButton
          title="Scanner un QR code"
          variant="secondary"
          onPress={() =>
            navigation.navigate('QRScannerModal', { onScanRoute: 'JournalForm' })
          }
        />
        <AppButton
          title="Voir une entrée"
          variant="ghost"
          onPress={() =>
            navigation.navigate('JournalDetail', { entryId: 'entry-01' })
          }
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  actions: {
    flex: 1,
  },
});
