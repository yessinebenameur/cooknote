import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';

import { AppButton, AppText } from '@/components/atoms';
import { useTheme } from '@/theme';
import { savePhotoPermanently } from '@/utils/media';

type ModalMode = 'choose' | 'camera' | 'permission-denied';

export interface PhotoPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onPhotoSelected: (persistentUri: string) => void;
}

export function PhotoPickerModal({
  visible,
  onClose,
  onPhotoSelected,
}: PhotoPickerModalProps) {
  const { theme } = useTheme();
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const cameraRef = useRef<Camera | null>(null);

  const [mode, setMode] = useState<ModalMode>('choose');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClose = (): void => {
    setMode('choose');
    setErrorMessage(null);
    setIsProcessing(false);
    onClose();
  };

  const handleOpenCamera = async (): Promise<void> => {
    setErrorMessage(null);
    if (hasPermission) {
      setMode('camera');
      return;
    }

    const granted = await requestPermission();
    if (granted) {
      setMode('camera');
    } else {
      setMode('permission-denied');
    }
  };

  const handlePickFromGallery = async (): Promise<void> => {
    setErrorMessage(null);
    setIsProcessing(true);
    try {
      const response = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        quality: 0.8,
      });

      if (response.didCancel) {
        return;
      }

      if (response.errorCode) {
        setErrorMessage(
          response.errorMessage ??
            'Impossible d’ouvrir la galerie pour le moment.',
        );
        return;
      }

      const uri = response.assets?.[0]?.uri;
      if (!uri) {
        setErrorMessage('Aucune photo sélectionnée.');
        return;
      }

      const persistentUri = await savePhotoPermanently(uri);
      onPhotoSelected(persistentUri);
      handleClose();
    } catch {
      setErrorMessage('Une erreur est survenue lors de l’import de la photo.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCapturePhoto = async (): Promise<void> => {
    if (!cameraRef.current || isProcessing) {
      return;
    }

    setErrorMessage(null);
    setIsProcessing(true);
    try {
      const photo = await cameraRef.current.takePhoto();
      const rawUri = photo.path.startsWith('file://')
        ? photo.path
        : `file://${photo.path}`;
      const persistentUri = await savePhotoPermanently(rawUri);
      onPhotoSelected(persistentUri);
      handleClose();
    } catch {
      setErrorMessage('Impossible de prendre la photo. Réessayez.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={mode !== 'camera'}
      animationType="slide"
      onRequestClose={handleClose}>
      {mode === 'camera' ? (
        <View style={styles.cameraContainer}>
          {device ? (
            <Camera
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              device={device}
              isActive={visible && mode === 'camera'}
              photo
            />
          ) : (
            <View style={styles.noCameraBox}>
              <AppText variant="body" color="#FFFFFF" align="center">
                Aucune caméra arrière détectée sur cet appareil.
              </AppText>
            </View>
          )}

          <View style={styles.cameraTopBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fermer la caméra"
              onPress={() => setMode('choose')}
              style={styles.cameraCloseButton}>
              <Ionicons name="close" size={26} color="#FFFFFF" />
            </Pressable>
          </View>

          <View style={styles.cameraBottomBar}>
            {errorMessage ? (
              <AppText variant="caption" color="#FFFFFF" align="center">
                {errorMessage}
              </AppText>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Prendre la photo"
              disabled={isProcessing || !device}
              onPress={() => {
                handleCapturePhoto().catch(() => undefined);
              }}
              style={[
                styles.shutterOuter,
                isProcessing || !device ? styles.shutterDisabled : null,
              ]}>
              {isProcessing ? (
                <ActivityIndicator color={theme.colors.primary} />
              ) : (
                <View style={styles.shutterInner} />
              )}
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.backdrop}>
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radius.lg,
                padding: theme.spacing.lg,
                gap: theme.spacing.md,
              },
            ]}>
            <View style={styles.sheetHeader}>
              <AppText variant="subheading">
                {mode === 'permission-denied'
                  ? 'Autorisation caméra requise'
                  : 'Ajouter une photo'}
              </AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fermer"
                hitSlop={8}
                onPress={handleClose}>
                <Ionicons
                  name="close"
                  size={24}
                  color={theme.colors.textSecondary}
                />
              </Pressable>
            </View>

            {mode === 'permission-denied' ? (
              <View style={styles.permissionContent}>
                <Ionicons
                  name="camera-outline"
                  size={40}
                  color={theme.colors.warning}
                />
                <AppText variant="body" align="center">
                  CookNote a besoin d’accéder à la caméra pour photographier vos
                  plats. Vous pouvez activer la permission dans les réglages de
                  l’appareil.
                </AppText>
                <AppButton
                  title="Ouvrir les réglages"
                  onPress={() => {
                    Linking.openSettings().catch(() => undefined);
                  }}
                />
                <AppButton
                  title="Choisir dans la galerie"
                  variant="secondary"
                  loading={isProcessing}
                  onPress={() => {
                    handlePickFromGallery().catch(() => undefined);
                  }}
                />
              </View>
            ) : (
              <View style={styles.optionsList}>
                <AppButton
                  title="Prendre une photo"
                  loading={isProcessing}
                  onPress={() => {
                    handleOpenCamera().catch(() => undefined);
                  }}
                />
                <AppButton
                  title="Choisir dans la galerie"
                  variant="secondary"
                  loading={isProcessing}
                  onPress={() => {
                    handlePickFromGallery().catch(() => undefined);
                  }}
                />
                {errorMessage ? (
                  <AppText variant="error" align="center">
                    {errorMessage}
                  </AppText>
                ) : null}
                <AppButton
                  title="Annuler"
                  variant="ghost"
                  onPress={handleClose}
                />
              </View>
            )}
          </View>
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
    padding: 16,
  },
  sheet: {
    width: '100%',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionsList: {
    gap: 12,
  },
  permissionContent: {
    alignItems: 'center',
    gap: 12,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'space-between',
  },
  noCameraBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  cameraTopBar: {
    paddingTop: 48,
    paddingHorizontal: 20,
    alignItems: 'flex-end',
  },
  cameraCloseButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBottomBar: {
    paddingBottom: 40,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 12,
  },
  shutterOuter: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  shutterInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
  },
  shutterDisabled: {
    opacity: 0.5,
  },
});
