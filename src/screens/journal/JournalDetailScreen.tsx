import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { JournalStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalDetail'>;

export function JournalDetailScreen({ route }: Props) {
  const { theme } = useTheme();
  const { entryId } = route.params;

  return (
    <AppLayout
      title="Détail de l'entrée"
      subtitle="Aperçu temporaire du carnet."
      edges={['bottom', 'left', 'right']}>
      <View style={styles.content}>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Identifiant de l’entrée : {entryId}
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
