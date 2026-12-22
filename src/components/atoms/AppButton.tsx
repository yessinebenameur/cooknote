import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme';
import { AppText } from './AppText';

export type AppButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  fullWidth = true,
  style,
  accessibilityLabel,
}: AppButtonProps) {
  const { theme } = useTheme();
  const isDisabled = disabled || loading;

  const getBackgroundColor = (pressed: boolean): string => {
    if (variant === 'ghost') {
      return pressed ? theme.colors.primarySoft : 'transparent';
    }
    if (variant === 'secondary') {
      return pressed ? theme.colors.surfaceElevated : theme.colors.surface;
    }
    if (variant === 'danger') {
      return pressed ? theme.colors.error : theme.colors.error;
    }
    return pressed ? theme.colors.primaryPressed : theme.colors.primary;
  };

  const textColor =
    variant === 'secondary' || variant === 'ghost'
      ? theme.colors.primary
      : theme.colors.textInverse;

  const borderColor =
    variant === 'secondary' ? theme.colors.primary : 'transparent';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: getBackgroundColor(pressed),
          borderColor,
          borderRadius: theme.radius.md,
          paddingVertical: theme.spacing.md - 2,
          paddingHorizontal: theme.spacing.lg,
          opacity: isDisabled ? 0.6 : 1,
        },
        variant === 'secondary' ? styles.outlined : null,
        fullWidth ? styles.fullWidth : null,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <AppText
          variant="body"
          weight={theme.typography.button.fontWeight}
          color={textColor}
          align="center">
          {title}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  outlined: {
    borderWidth: 1.5,
  },
  fullWidth: {
    width: '100%',
  },
});
