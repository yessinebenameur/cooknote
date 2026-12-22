import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';

import { AppButton, AppInput, AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store';
import { useTheme } from '@/theme';
import {
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
} from '@/utils/validators';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUp'>;

interface SignUpFieldErrors {
  name: string | null;
  email: string | null;
  password: string | null;
  confirmPassword: string | null;
}

export function SignUpScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { register, status, error, clearError } = useAuthStore(
    useShallow(state => ({
      register: state.register,
      status: state.status,
      error: state.error,
      clearError: state.clearError,
    })),
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<SignUpFieldErrors>({
    name: null,
    email: null,
    password: null,
    confirmPassword: null,
  });

  const isLoading = status === 'loading';

  const handleNameBlur = (): void => {
    setFieldErrors(prev => ({ ...prev, name: validateName(name) }));
  };

  const handleEmailBlur = (): void => {
    setFieldErrors(prev => ({ ...prev, email: validateEmail(email) }));
  };

  const handlePasswordBlur = (): void => {
    setFieldErrors(prev => ({
      ...prev,
      password: validatePassword(password),
      confirmPassword:
        confirmPassword.length > 0
          ? validateConfirmPassword(password, confirmPassword)
          : prev.confirmPassword,
    }));
  };

  const handleConfirmPasswordBlur = (): void => {
    setFieldErrors(prev => ({
      ...prev,
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    }));
  };

  const handleSubmit = async (): Promise<void> => {
    const nextErrors: SignUpFieldErrors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    };

    setFieldErrors(nextErrors);
    if (
      nextErrors.name ||
      nextErrors.email ||
      nextErrors.password ||
      nextErrors.confirmPassword
    ) {
      return;
    }

    clearError();
    await register(name, email, password);
  };

  const handleNavigateToLogin = (): void => {
    clearError();
    navigation.navigate('Login');
  };

  return (
    <AppLayout
      title="Créer un compte"
      subtitle="Créez votre profil local CookNote pour sauvegarder vos recettes."
      contentContainerStyle={styles.layoutContent}>
      <View style={[styles.form, { gap: theme.spacing.md }]}>
        <AppInput
          label="Nom"
          value={name}
          onChangeText={text => {
            setName(text);
            if (error) {
              clearError();
            }
          }}
          onBlur={handleNameBlur}
          error={fieldErrors.name}
          placeholder="Votre prénom"
          autoCapitalize="words"
          autoComplete="name"
          returnKeyType="next"
        />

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
          placeholder="Au moins 8 caractères"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          showPasswordToggle
          returnKeyType="next"
        />

        <AppInput
          label="Confirmation du mot de passe"
          value={confirmPassword}
          onChangeText={text => {
            setConfirmPassword(text);
            if (error) {
              clearError();
            }
          }}
          onBlur={handleConfirmPasswordBlur}
          error={fieldErrors.confirmPassword}
          placeholder="Confirmez le mot de passe"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          showPasswordToggle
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
          title="S'inscrire"
          loading={isLoading}
          onPress={() => {
            handleSubmit().catch(() => undefined);
          }}
          style={styles.submitButton}
        />

        <View style={styles.footer}>
          <AppText variant="caption">Déjà un compte ? </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Se connecter"
            onPress={handleNavigateToLogin}>
            <AppText
              variant="caption"
              weight="700"
              color={theme.colors.primary}>
              Se connecter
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
