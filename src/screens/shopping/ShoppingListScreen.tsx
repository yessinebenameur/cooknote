import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useCurrentUser, useShoppingStats } from '@/store';
import { useTheme } from '@/theme';

export function ShoppingListScreen() {
  const { theme } = useTheme();
  const currentUser = useCurrentUser();
  const { checkedCount, totalCount } = useShoppingStats(currentUser?.id ?? null);

  return (
    <AppLayout
      title="Courses"
      subtitle={`${checkedCount} / ${totalCount} articles achetés`}
      edges={['bottom', 'left', 'right']}>
      <View style={styles.content}>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Liste de courses temporaire prête pour la navigation.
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
