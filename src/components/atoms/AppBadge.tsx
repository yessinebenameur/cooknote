import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';
import { AppText } from './AppText';

export type AppBadgeVariant = 'default' | 'primary' | 'success' | 'warning';

export interface AppBadgeProps {
  label: string;
  variant?: AppBadgeVariant;
  style?: StyleProp<ViewStyle>;
}

export function AppBadge({
  label,
  variant = 'default',
  style,
}: AppBadgeProps) {
  const { theme } = useTheme();

  const backgroundColor =
    variant === 'primary'
      ? theme.colors.primarySoft
      : variant === 'success'
      ? theme.colors.surfaceElevated
      : variant === 'warning'
      ? theme.colors.surfaceElevated
      : theme.colors.surfaceElevated;

  const textColor =
    variant === 'primary'
      ? theme.colors.primary
      : variant === 'success'
      ? theme.colors.success
      : variant === 'warning'
      ? theme.colors.warning
      : theme.colors.textSecondary;

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor,
          borderRadius: theme.radius.full,
          paddingHorizontal: theme.spacing.sm + 2,
          paddingVertical: theme.spacing.xs,
        },
        style,
      ]}>
      <AppText variant="caption" weight="600" color={textColor}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
  },
});
