import React from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/atoms';
import { useTheme } from '@/theme';

export interface FilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function FilterChip({ label, selected, onPress }: FilterChipProps) {
  const { theme } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected
            ? theme.colors.primary
            : pressed
            ? theme.colors.surfaceElevated
            : theme.colors.surface,
          borderColor: selected ? theme.colors.primary : theme.colors.border,
          borderRadius: theme.radius.full,
          paddingHorizontal: theme.spacing.md - 2,
          paddingVertical: theme.spacing.sm - 1,
        },
      ]}>
      <AppText
        variant="caption"
        weight="600"
        color={selected ? theme.colors.textInverse : theme.colors.textPrimary}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
});
