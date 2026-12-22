import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { JournalStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalForm'>;

export function JournalFormScreen({ route }: Props) {
  const { theme } = useTheme();
  const scannedRecipeId = route.params?.scannedRecipeId;

  return (
    <AppLayout
      title="Nouvelle entrée"
      subtitle="Enregistrer un plat réalisé."
      edges={['bottom', 'left', 'right']}>
      <View style={styles.content}>
        <AppText variant="body" color={theme.colors.textSecondary}>
          {scannedRecipeId
            ? `Recette scannée : ${scannedRecipeId}`
            : 'Aucune recette scannée.'}
        </AppText>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
});
