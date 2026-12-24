import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { LANGUAGE_OPTIONS } from '../i18n';
import {
  encodeMedicationList,
  openWhatsAppMessage,
  parseMedicationImport,
  shareViaSystem,
} from '../services/whatsapp';
import { exportBackupJSON, importBackupJSON } from '../services/backup';

export const CaregiverScreen: React.FC = () => {
  const { t } = useTranslation();
  const { data, colors, fonts, isRTL, saveCaregiver, importMedications, restoreData, setLanguage } = useApp();

  const [name, setName] = useState(data.caregiver?.name ?? '');
  const [phone, setPhone] = useState(data.caregiver?.phone ?? '');
  const [importText, setImportText] = useState('');

  useEffect(() => {
    setName(data.caregiver?.name ?? '');
    setPhone(data.caregiver?.phone ?? '');
  }, [data.caregiver]);

  const handleSaveCaregiver = () => {
    saveCaregiver({ name: name.trim(), phone: phone.trim() });
    Alert.alert(t('common.ok'), t('caregiver.saved'));
  };

  const handleShareWhatsApp = async () => {
    if (!phone.trim()) {
      Alert.alert(t('common.error'), t('caregiver.noCaregiverWarning'));
      return;
    }
    const msg = encodeMedicationList(data.medications);
    await openWhatsAppMessage(phone.trim(), msg);
  };

  const handleImportList = () => {
    const meds = parseMedicationImport(importText);
    if (!meds) {
      Alert.alert(t('common.error'), t('caregiver.importError'));
      return;
    }
    importMedications(meds);
    setImportText('');
    Alert.alert(t('common.ok'), t('caregiver.importSuccess', { count: meds.length }));
  };

  const handleExportBackup = async () => {
    const ok = await exportBackupJSON(data);
    if (ok) {
      Alert.alert(t('common.ok'), t('caregiver.exportSuccess'));
    }
  };

  const handleImportBackup = async () => {
    const restored = await importBackupJSON();
    if (!restored) {
      Alert.alert(t('common.error'), t('caregiver.restoreError'));
      return;
    }
    await restoreData(restored);
    Alert.alert(t('common.ok'), t('caregiver.restoreSuccess'));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={t('caregiver.title')} subtitle={t('caregiver.subtitle')} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Language selector */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text, fontFamily: fonts.title, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('caregiver.languageTitle')}
          </Text>
          <View style={styles.langGrid}>
            {LANGUAGE_OPTIONS.map((opt) => {
              const selected = data.language === opt.code;
              return (
                <TouchableOpacity
                  key={opt.code}
                  style={[
                    styles.langChip,
                    {
                      backgroundColor: selected ? colors.primary : colors.surfaceAlt,
                      borderColor: selected ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setLanguage(opt.code)}
                >
                  <Text style={[styles.langText, { color: selected ? '#fff' : colors.text, fontFamily: fonts.bodyBold }]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={[styles.hint, { color: colors.textSecondary, fontFamily: fonts.body, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('caregiver.languageRestartNote')}
          </Text>
        </View>

        {/* Caregiver form */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.text, fontFamily: fonts.bodyBold, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('caregiver.name')}
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t('caregiver.namePlaceholder')}
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, fontFamily: fonts.body, textAlign: isRTL ? 'right' : 'left' }]}
          />

          <Text style={[styles.label, { color: colors.text, fontFamily: fonts.bodyBold, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('caregiver.phone')}
          </Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder={t('caregiver.phonePlaceholder')}
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, fontFamily: fonts.body, textAlign: isRTL ? 'right' : 'left' }]}
          />
          <Text style={[styles.hint, { color: colors.textSecondary, fontFamily: fonts.body, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('caregiver.phoneHint')}
          </Text>

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
            onPress={handleSaveCaregiver}
          >
            <Text style={[styles.btnText, { fontFamily: fonts.bodyBold }]}>{t('caregiver.save')}</Text>
          </TouchableOpacity>
        </View>

        {/* Share list */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text, fontFamily: fonts.title, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('caregiver.shareTitle')}
          </Text>
          <Text style={[styles.hint, { color: colors.textSecondary, fontFamily: fonts.body, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('caregiver.shareDesc')}
          </Text>
          <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <TouchableOpacity
              style={[styles.primaryBtn, { flex: 1, backgroundColor: colors.whatsapp }]}
              onPress={handleShareWhatsApp}
            >
              <Ionicons name="logo-whatsapp" size={20} color="#fff" />
              <Text style={[styles.btnText, { fontFamily: fonts.bodyBold }]}>{t('caregiver.shareWhatsapp')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.primaryBtn, { flex: 1, backgroundColor: colors.surfaceAlt, borderColor: colors.border, borderWidth: 1 }]}
              onPress={() => shareViaSystem(data.medications)}
            >
              <Ionicons name="share-social-outline" size={20} color={colors.text} />
              <Text style={[styles.btnText, { color: colors.text, fontFamily: fonts.bodyBold }]}>
                {t('caregiver.shareSystem')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Import list */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text, fontFamily: fonts.title, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('caregiver.importTitle')}
          </Text>
          <TextInput
            value={importText}
            onChangeText={setImportText}
            multiline
            placeholder={t('caregiver.importPlaceholder')}
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              styles.textArea,
              { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, fontFamily: fonts.body, textAlign: isRTL ? 'right' : 'left' },
            ]}
          />
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
            onPress={handleImportList}
          >
            <Text style={[styles.btnText, { fontFamily: fonts.bodyBold }]}>{t('caregiver.importBtn')}</Text>
          </TouchableOpacity>
        </View>

        {/* Backup & Restore */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text, fontFamily: fonts.title, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('caregiver.backupTitle')}
          </Text>
          <Text style={[styles.hint, { color: colors.textSecondary, fontFamily: fonts.body, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('caregiver.backupDesc')}
          </Text>
          <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <TouchableOpacity
              style={[styles.primaryBtn, { flex: 1, backgroundColor: colors.primary }]}
              onPress={handleExportBackup}
            >
              <Ionicons name="download-outline" size={20} color="#fff" />
              <Text style={[styles.btnText, { fontFamily: fonts.bodyBold }]}>{t('caregiver.exportJson')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.primaryBtn, { flex: 1, backgroundColor: colors.surfaceAlt, borderColor: colors.border, borderWidth: 1 }]}
              onPress={handleImportBackup}
            >
              <Ionicons name="cloud-upload-outline" size={20} color={colors.text} />
              <Text style={[styles.btnText, { color: colors.text, fontFamily: fonts.bodyBold }]}>
                {t('caregiver.importJson')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  cardTitle: { fontSize: 20 },
  label: { fontSize: 15 },
  hint: { fontSize: 13 },
  input: {
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  textArea: {
    minHeight: 90,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  row: { gap: 10 },
  primaryBtn: {
    minHeight: 50,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },
  btnText: { color: '#fff', fontSize: 15 },
  langGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langChip: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langText: { fontSize: 15 },
});
