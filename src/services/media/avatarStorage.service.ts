import { Alert } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

export type AvatarSource = 'gallery' | 'camera';

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.82,
};

const SOURCE_STRATEGY: Record<
  AvatarSource,
  {
    requestPermission: () => Promise<ImagePicker.PermissionResponse>;
    launch: (options: ImagePicker.ImagePickerOptions) => Promise<ImagePicker.ImagePickerResult>;
    deniedMessage: string;
  }
> = {
  gallery: {
    requestPermission: ImagePicker.requestMediaLibraryPermissionsAsync,
    launch: ImagePicker.launchImageLibraryAsync,
    deniedMessage: 'Permita o acesso à galeria nas configurações para escolher sua foto.',
  },
  camera: {
    requestPermission: ImagePicker.requestCameraPermissionsAsync,
    launch: ImagePicker.launchCameraAsync,
    deniedMessage: 'Permita o acesso à câmera nas configurações para tirar sua foto.',
  },
};

const getAvatarsDir = () => new Directory(Paths.document, 'avatars');

const extractExt = (uri: string): string => {
  const clean = uri.split('?')[0];
  const ext = clean.split('.').pop()?.toLowerCase() ?? 'jpg';
  return /^[a-z0-9]{2,5}$/.test(ext) ? ext : 'jpg';
};

export const avatarStorageService = {
  /**
   * Copies the temporary image picker asset into permanent document storage
   * so iOS/Android cache cleanups never erase the user's profile picture.
   */
  async persistFile(sourceUri: string, previousUri?: string | null): Promise<string> {
    const dir = getAvatarsDir();
    dir.create({ idempotent: true, intermediates: true });
    const destination = new File(dir, `avatar_${Date.now()}.${extractExt(sourceUri)}`);
    await new File(sourceUri).copy(destination);
    this.removeFile(previousUri);
    return destination.uri;
  },

  removeFile(uri?: string | null): void {
    const dir = getAvatarsDir();
    if (!uri?.startsWith(dir.uri)) return;
    try {
      const target = new File(uri);
      if (target.exists) target.delete();
    } catch {
      // Ignore cleanup failures if OS already removed the file
    }
  },

  async pickAndPersist(source: AvatarSource, previousUri?: string | null): Promise<string | null> {
    const strategy = SOURCE_STRATEGY[source];
    const permission = await strategy.requestPermission();
    if (!permission.granted) {
      Alert.alert('Permissão necessária', strategy.deniedMessage);
      return null;
    }

    const result = await strategy.launch(PICKER_OPTIONS);
    const assetUri = result.canceled ? null : result.assets[0]?.uri ?? null;
    return assetUri ? this.persistFile(assetUri, previousUri) : null;
  },

  promptSource(
    hasPhoto: boolean,
    onSelect: (source: AvatarSource) => void,
    onRemove?: () => void,
  ): void {
    const actions = [
      { text: 'Escolher da Galeria', onPress: () => onSelect('gallery') },
      { text: 'Tirar Foto', onPress: () => onSelect('camera') },
      ...(hasPhoto && onRemove
        ? [{ text: 'Remover Foto', style: 'destructive' as const, onPress: onRemove }]
        : []),
      { text: 'Cancelar', style: 'cancel' as const },
    ];
    Alert.alert('Foto de Perfil', 'Como deseja definir sua foto?', actions);
  },
};
