import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';

import { AppButton, AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { RootStackParamList } from '@/navigation/types';
import { RecipeNotFoundError } from '@/repositories';
import { useRecipesStore } from '@/store';
import { useTheme } from '@/theme';
import { parseCookNoteQrValue } from '@/utils/media';

type Props = NativeStackScreenProps<RootStackParamList, 'QRScannerModal'>;

export function QRScannerModal({ navigation }: Props) {
  const { theme } = useTheme();
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const getRecipeById = useRecipesStore(state => state.getRecipeById);

  const [permissionChecked, setPermissionChecked] = useState(hasPermission);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const lockRef = useRef(false);

  useEffect(() => {
    if (hasPermission) {
      setPermissionChecked(true);
      return;
    }

    let mounted = true;
    const askPermission = async (): Promise<void> => {
      await requestPermission();
      if (mounted) {
        setPermissionChecked(true);
      }
    };

    askPermission().catch(() => {
      if (mounted) {
        setPermissionChecked(true);
      }
    });

    return () => {
      mounted = false;
    };
  }, [hasPermission, requestPermission]);

  const handleQrValue = async (rawValue: string): Promise<void> => {
    const recipeId = parseCookNoteQrValue(rawValue);
    if (!recipeId) {
      setScanError(
        'QR code invalide. Format attendu : cooknote://recipe/{id}.',
      );
      return;
    }

    setIsLookingUp(true);
    try {
      const recipe = await getRecipeById(recipeId);
      navigation.navigate('MainTabs', {
        screen: 'JournalTab',
        params: {
          screen: 'JournalForm',
          params: { scannedRecipeId: recipe.id },
        },
      });
    } catch (error: unknown) {
      if (error instanceof RecipeNotFoundError) {
        setScanError('Recette introuvable pour ce QR code.');
      } else {
        setScanError(
          'Impossible de vérifier cette recette pour le moment. Réessayez.',
        );
      }
    } finally {
      setIsLookingUp(false);
    }
  };

  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: codes => {
      if (lockRef.current || scanError !== null) {
        return;
      }

      const rawValue = codes[0]?.value;
      if (!rawValue) {
        return;
      }

      lockRef.current = true;
      handleQrValue(rawValue).catch(() => {
        setScanError('Erreur lors de la lecture du QR code.');
      });
    },
  });

  const handleScanAgain = (): void => {
    setScanError(null);
    lockRef.current = false;
  };

  if (!permissionChecked) {
    return (
      <AppLayout scrollable={false} edges={['bottom', 'left', 'right']}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <AppText variant="caption">Vérification de la caméra...</AppText>
        </View>
      </AppLayout>
    );
  }

  if (!hasPermission) {
    return (
      <AppLayout scrollable={false} edges={['bottom', 'left', 'right']}>
        <View style={styles.centered}>
          <Ionicons
            name="camera-outline"
            size={48}
            color={theme.colors.warning}
          />
          <AppText variant="heading" align="center">
            Accès caméra refusé
          </AppText>
          <AppText variant="body" align="center" color={theme.colors.textSecondary}>
            Autorisez la caméra dans les réglages pour scanner un QR code
            CookNote.
          </AppText>
          <AppButton
            title="Ouvrir les réglages"
            onPress={() => {
              Linking.openSettings().catch(() => undefined);
            }}
          />
          <AppButton
            title="Fermer"
            variant="ghost"
            onPress={() => navigation.goBack()}
          />
        </View>
      </AppLayout>
    );
  }

  if (!device) {
    return (
      <AppLayout scrollable={false} edges={['bottom', 'left', 'right']}>
        <View style={styles.centered}>
          <Ionicons
            name="alert-circle-outline"
            size={48}
            color={theme.colors.error}
          />
          <AppText variant="body" align="center">
            Aucune caméra arrière disponible sur cet appareil.
          </AppText>
          <AppButton title="Fermer" onPress={() => navigation.goBack()} />
        </View>
      </AppLayout>
    );
  }

  return (
    <View style={styles.cameraRoot}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={scanError === null && !isLookingUp}
        codeScanner={codeScanner}
      />

      <View style={styles.overlay}>
        <AppText
          variant="body"
          weight="600"
          color="#FFFFFF"
          align="center"
          style={styles.instruction}>
          Placez le QR code cooknote://recipe/… dans le cadre
        </AppText>

        <View
          style={[
            styles.frame,
            {
              borderColor: scanError
                ? theme.colors.error
                : theme.colors.primary,
            },
          ]}
        />

        <View
          style={[
            styles.bottomPanel,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.md,
            },
          ]}>
          {isLookingUp ? (
            <View style={styles.lookupRow}>
              <ActivityIndicator color={theme.colors.primary} />
              <AppText variant="body">Recherche de la recette...</AppText>
            </View>
          ) : scanError ? (
            <View style={styles.errorBox}>
              <AppText variant="error" align="center">
                {scanError}
              </AppText>
              <AppButton title="Scanner à nouveau" onPress={handleScanAgain} />
            </View>
          ) : (
            <AppText variant="caption" align="center">
              La détection est automatique.
            </AppText>
          )}

          <AppButton
            title="Fermer"
            variant="ghost"
            onPress={() => navigation.goBack()}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cameraRoot: {
    flex: 1,
    backgroundColor: '#000000',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  instruction: {
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  frame: {
    width: 240,
    height: 240,
    borderWidth: 3,
    borderRadius: 20,
  },
  bottomPanel: {
    width: '100%',
    gap: 8,
  },
  lookupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  errorBox: {
    gap: 10,
  },
});
