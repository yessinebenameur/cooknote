import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';

import { AppButton, AppInput, AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store';
import { useTheme } from '@/theme';
import { validateEmail } from '@/utils/validators';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

interface LoginFieldErrors {
  email: string | null;
  password: string | null;
}

export function LoginScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { login, status, error, clearError } = useAuthStore(
    useShallow(state => ({
      login: state.login,
      status: state.status,
      error: state.error,
      clearError: state.clearError,
    })),
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({
    email: null,
    password: null,
  });

  const isLoading = status === 'loading';

  const validatePasswordField = (value: string): string | null => {
    if (value.length === 0) {
      return 'Le mot de passe est requis.';
    }
    return null;
  };

  const handleEmailBlur = (): void => {
    setFieldErrors(prev => ({ ...prev, email: validateEmail(email) }));
  };

  const handlePasswordBlur = (): void => {
    setFieldErrors(prev => ({
      ...prev,
      password: validatePasswordField(password),
    }));
  };

  const handleSubmit = async (): Promise<void> => {
    const emailError = validateEmail(email);
    const passwordError = validatePasswordField(password);

    setFieldErrors({ email: emailError, password: passwordError });
    if (emailError || passwordError) {
      return;
    }

    clearError();
    await login(email, password);
  };

  const handleNavigateToSignUp = (): void => {
    clearError();
    navigation.navigate('SignUp');
  };

  return (
    <AppLayout
      title="Connexion"
      subtitle="Connectez-vous pour retrouver vos recettes, courses et notes."
      contentContainerStyle={styles.layoutContent}>
      <View style={[styles.form, { gap: theme.spacing.md }]}>
        <AppInput
          label="Email"
          value={email}
          onChangeText={text => {
            setEmail(text);
            if (error) {
              clearError();
            }
          }}
          onBlur={handleEmailBlur}
          error={fieldErrors.email}
          placeholder="etudiant@exemple.fr"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          returnKeyType="next"
        />

        <AppInput
          label="Mot de passe"
          value={password}
          onChangeText={text => {
            setPassword(text);
            if (error) {
              clearError();
            }
          }}
          onBlur={handlePasswordBlur}
          error={fieldErrors.password}
          placeholder="Votre mot de passe"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="password"
          showPasswordToggle
          showPasswordLabel="Afficher le mot de passe"
          hidePasswordLabel="Masquer le mot de passe"
          returnKeyType="done"
          onSubmitEditing={() => {
            handleSubmit().catch(() => undefined);
          }}
        />

        {error ? (
          <View
            style={[
              styles.errorBanner,
              {
                backgroundColor: theme.colors.errorSoft,
                borderRadius: theme.radius.sm,
                padding: theme.spacing.sm + 4,
              },
            ]}>
            <AppText variant="error" align="center">
              {error}
            </AppText>
          </View>
        ) : null}

        <AppButton
          title="Se connecter"
          loading={isLoading}
          onPress={() => {
            handleSubmit().catch(() => undefined);
          }}
          style={styles.submitButton}
        />

        <View style={styles.footer}>
          <AppText variant="caption">Pas encore de compte ? </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Créer un compte"
            onPress={handleNavigateToSignUp}>
            <AppText
              variant="caption"
              weight="700"
              color={theme.colors.primary}>
              Créer un compte
            </AppText>
          </Pressable>
        </View>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  layoutContent: {
    justifyContent: 'center',
  },
  form: {
    width: '100%',
  },
  errorBanner: {
    width: '100%',
  },
  submitButton: {
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
});
