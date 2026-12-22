import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type NativeSyntheticEvent,
  type StyleProp,
  type TargetedEvent,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/theme';
import { AppText } from './AppText';

export interface AppInputProps extends TextInputProps {
  label: string;
  error?: string | null;
  containerStyle?: StyleProp<ViewStyle>;
  showPasswordToggle?: boolean;
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
}

export function AppInput({
  label,
  error,
  containerStyle,
  showPasswordToggle = false,
  showPasswordLabel = 'Afficher',
  hidePasswordLabel = 'Masquer',
  secureTextEntry = false,
  onFocus,
  onBlur,
  style,
  ...rest
}: AppInputProps) {
  const { theme } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleFocus = (event: NativeSyntheticEvent<TargetedEvent>): void => {
    setIsFocused(true);
    onFocus?.(event);
  };

  const handleBlur = (event: NativeSyntheticEvent<TargetedEvent>): void => {
    setIsFocused(false);
    onBlur?.(event);
  };

  const borderColor = error
    ? theme.colors.error
    : isFocused
    ? theme.colors.primary
    : theme.colors.border;

  const effectiveSecureTextEntry = showPasswordToggle
    ? !isPasswordVisible
    : secureTextEntry;

  return (
    <View style={[styles.container, containerStyle]}>
      <AppText
        variant="caption"
        weight="600"
        color={theme.colors.textPrimary}
        style={styles.label}>
        {label}
      </AppText>

      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: theme.colors.inputBackground,
            borderColor,
            borderRadius: theme.radius.md,
          },
        ]}>
        <TextInput
          placeholderTextColor={theme.colors.textSecondary}
          secureTextEntry={effectiveSecureTextEntry}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[
            styles.input,
            {
              color: theme.colors.textPrimary,
              fontSize: theme.typography.body.fontSize,
              paddingHorizontal: theme.spacing.md,
              paddingVertical: theme.spacing.sm + 4,
            },
            style,
          ]}
          {...rest}
        />

        {showPasswordToggle ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isPasswordVisible ? hidePasswordLabel : showPasswordLabel
            }
            onPress={() => setIsPasswordVisible(prev => !prev)}
            style={styles.toggleButton}>
            <AppText
              variant="caption"
              weight="600"
              color={theme.colors.primary}>
              {isPasswordVisible ? hidePasswordLabel : showPasswordLabel}
            </AppText>
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <AppText variant="error" style={styles.errorText}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    minHeight: 48,
  },
  input: {
    flex: 1,
  },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  errorText: {
    marginTop: 4,
  },
});
