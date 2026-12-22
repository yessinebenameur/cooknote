import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { useTheme } from '@/theme';
import type { Rating } from '@/types';

const RATINGS: readonly Rating[] = [1, 2, 3, 4, 5];

export interface RatingStarsProps {
  value: Rating;
  onChange?: (rating: Rating) => void;
  size?: number;
}

export function RatingStars({
  value,
  onChange,
  size = 22,
}: RatingStarsProps) {
  const { theme } = useTheme();
  const isInteractive = typeof onChange === 'function';

  return (
    <View
      style={styles.row}
      accessibilityRole={isInteractive ? 'adjustable' : 'text'}
      accessibilityLabel={`Note ${value} sur 5`}>
      {RATINGS.map(star => {
        const filled = star <= value;
        const icon = (
          <Ionicons
            name={filled ? 'star' : 'star-outline'}
            size={size}
            color={filled ? theme.colors.warning : theme.colors.textSecondary}
          />
        );

        if (!isInteractive) {
          return <View key={star}>{icon}</View>;
        }

        return (
          <Pressable
            key={star}
            accessibilityRole="button"
            accessibilityLabel={`Donner ${star} étoile${star > 1 ? 's' : ''}`}
            accessibilityState={{ selected: filled }}
            hitSlop={6}
            onPress={() => onChange(star)}>
            {icon}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
