import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppButton, AppText } from '@/components/atoms';
import { useTheme } from '@/theme';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({
  message = 'Chargement des recettes...',
}: LoadingStateProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { gap: theme.spacing.md - 4 }]}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <AppText variant="caption" align="center">
        {message}
      </AppText>
    </View>
  );
}

interface EmptyStateProps {
  title: string;
  message?: string;
  iconName?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  message,
  iconName = 'file-tray-outline',
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { gap: theme.spacing.sm + 2 }]}>
      <Ionicons name={iconName} size={44} color={theme.colors.textSecondary} />
      <AppText variant="subheading" align="center">
        {title}
      </AppText>
      {message ? (
        <AppText variant="caption" align="center">
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <AppButton
          title={actionLabel}
          variant="secondary"
          fullWidth={false}
          onPress={onAction}
          style={styles.button}
        />
      ) : null}
    </View>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  retryLabel?: string;
}

export function ErrorState({
  message,
  onRetry,
  retryLabel = 'Réessayer',
}: ErrorStateProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { gap: theme.spacing.sm + 2 }]}>
      <Ionicons
        name="alert-circle-outline"
        size={44}
        color={theme.colors.error}
      />
      <AppText variant="subheading" align="center">
        Oups, une erreur est survenue
      </AppText>
      <AppText variant="caption" align="center" color={theme.colors.error}>
        {message}
      </AppText>
      <AppButton
        title={retryLabel}
        onPress={onRetry}
        fullWidth={false}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  button: {
    marginTop: 8,
  },
});
