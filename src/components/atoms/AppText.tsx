import React from 'react';
import {
  StyleSheet,
  Text,
  type StyleProp,
  type TextProps,
  type TextStyle,
} from 'react-native';

import { useTheme } from '@/theme';

export type AppTextVariant =
  | 'title'
  | 'heading'
  | 'subheading'
  | 'body'
  | 'caption'
  | 'error';

export interface AppTextProps extends TextProps {
  variant?: AppTextVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  weight?: TextStyle['fontWeight'];
  style?: StyleProp<TextStyle>;
}

export function AppText({
  variant = 'body',
  color,
  align,
  weight,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { theme } = useTheme();

  const typographyStyle =
    variant === 'error' ? theme.typography.caption : theme.typography[variant];

  const defaultColor =
    variant === 'error'
      ? theme.colors.error
      : variant === 'caption'
      ? theme.colors.textSecondary
      : theme.colors.textPrimary;

  return (
    <Text
      style={[
        styles.base,
        typographyStyle,
        { color: color ?? defaultColor, textAlign: align },
        weight ? { fontWeight: weight } : null,
        style,
      ]}
      {...rest}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    flexShrink: 1,
  },
});
