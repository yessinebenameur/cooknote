import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton, AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { RootStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'QRScannerModal'>;

export function QRScannerModalScreen({ route, navigation }: Props) {
  const { theme } = useTheme();
  const onScanRoute = route.params?.onScanRoute;

  return (
    <AppLayout
      title="Scanner un QR code"
      subtitle="Modale temporaire pour le scan cooknote://recipe/{id}."
      edges={['bottom', 'left', 'right']}>
      <View style={[styles.content, { gap: theme.spacing.md }]}>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Cible après scan : {onScanRoute ?? 'aucune'}
        </AppText>
        <AppButton title="Fermer" onPress={() => navigation.goBack()} />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
});
