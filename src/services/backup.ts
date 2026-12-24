import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { AppData } from '../types';

export async function exportBackupJSON(data: AppData): Promise<boolean> {
  try {
    const filename = `dweyeti-backup-${new Date().toISOString().slice(0, 10)}.json`;
    const fileUri = `${FileSystem.cacheDirectory}${filename}`;
    await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(data, null, 2), {
      encoding: FileSystem.EncodingType.UTF8,
    });
    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) return false;
    await Sharing.shareAsync(fileUri, {
      mimeType: 'application/json',
      dialogTitle: filename,
      UTI: 'public.json',
    });
    return true;
  } catch (err) {
    console.warn('Export backup failed:', err);
    return false;
  }
}

export async function importBackupJSON(): Promise<AppData | null> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/json',
      copyToCacheDirectory: true,
    });
    if (result.canceled || !result.assets?.[0]?.uri) {
      return null;
    }
    const content = await FileSystem.readAsStringAsync(result.assets[0].uri, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    const parsed = JSON.parse(content) as Partial<AppData>;
    if (!Array.isArray(parsed.medications) || !Array.isArray(parsed.logs)) {
      return null;
    }
    return {
      medications: parsed.medications,
      logs: parsed.logs,
      caregiver: parsed.caregiver ?? null,
      language: parsed.language ?? 'fr',
    };
  } catch (err) {
    console.warn('Import backup failed:', err);
    return null;
  }
}
