import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { MealTiming, Medication } from '../types';
import { useApp } from '../context/AppContext';
import { isValidTime } from '../utils/schedule';

interface MedicationModalProps {
  visible: boolean;
  editing: Medication | null;
  onClose: () => void;
  onSave: (payload: Omit<Medication, 'id' | 'createdAt'>, existingId?: string) => void;
}

const MEAL_OPTIONS: MealTiming[] = ['before', 'during', 'after', 'any'];

export const MedicationModal: React.FC<MedicationModalProps> = ({
  visible,
  editing,
  onClose,
  onSave,
}) => {
  const { t } = useTranslation();
  const { colors, fonts, isRTL } = useApp();

  const [name, setName] = useState('');
  const [dose, setDose] = useState('');
  const [times, setTimes] = useState<string[]>(['08:00']);
  const [mealTiming, setMealTiming] = useState<MealTiming>('after');
  const [remainingPills, setRemainingPills] = useState('30');
  const [renewalDate, setRenewalDate] = useState('');

  useEffect(() => {
    if (visible) {
      if (editing) {
        setName(editing.name);
        setDose(editing.dose);
        setTimes(editing.times.length > 0 ? [...editing.times] : ['08:00']);
        setMealTiming(editing.mealTiming);
        setRemainingPills(String(editing.remainingPills));
        setRenewalDate(editing.renewalDate ?? '');
      } else {
        setName('');
        setDose('');
        setTimes(['08:00']);
        setMealTiming('after');
        setRemainingPills('30');
        setRenewalDate('');
      }
    }
  }, [visible, editing]);

  const handleSave = () => {
    const cleanTimes = times.map((x) => x.trim()).filter(isValidTime);
    if (!name.trim() || !dose.trim() || cleanTimes.length === 0) {
      Alert.alert(t('common.error'), t('medications.validationError'));
      return;
    }
    onSave(
      {
        name: name.trim(),
        dose: dose.trim(),
        times: cleanTimes,
        mealTiming,
        remainingPills: Math.max(0, parseInt(remainingPills, 10) || 0),
        renewalDate: renewalDate.trim() || undefined,
      },
      editing?.id
    );
    onClose();
  };

  const updateTimeAt = (index: number, value: string) => {
    setTimes((prev) => prev.map((tVal, i) => (i === index ? value : tVal)));
  };

  const addTimeField = () => setTimes((prev) => [...prev, '20:00']);
  const removeTimeAt = (index: number) =>
    setTimes((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: colors.background }]}>
          <View style={[styles.headerRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={[styles.title, { color: colors.text, fontFamily: fonts.title }]}>
              {editing ? t('medications.edit') : t('medications.add')}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} accessibilityLabel={t('medications.cancel')}>
              <Ionicons name="close" size={26} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
            <Text style={[styles.label, { color: colors.text, fontFamily: fonts.bodyBold, textAlign: isRTL ? 'right' : 'left' }]}>
              {t('medications.name')}
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={t('medications.namePlaceholder')}
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, fontFamily: fonts.body, textAlign: isRTL ? 'right' : 'left' },
              ]}
            />

            <Text style={[styles.label, { color: colors.text, fontFamily: fonts.bodyBold, textAlign: isRTL ? 'right' : 'left' }]}>
              {t('medications.dose')}
            </Text>
            <TextInput
              value={dose}
              onChangeText={setDose}
              placeholder={t('medications.dosePlaceholder')}
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, fontFamily: fonts.body, textAlign: isRTL ? 'right' : 'left' },
              ]}
            />

            <Text style={[styles.label, { color: colors.text, fontFamily: fonts.bodyBold, textAlign: isRTL ? 'right' : 'left' }]}>
              {t('medications.times')}
            </Text>
            {times.map((timeVal, idx) => (
              <View key={idx} style={[styles.timeRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                <TextInput
                  value={timeVal}
                  onChangeText={(v) => updateTimeAt(idx, v)}
                  placeholder="08:00"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="numbers-and-punctuation"
                  style={[
                    styles.input,
                    { flex: 1, backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, fontFamily: fonts.body },
                  ]}
                />
                {times.length > 1 ? (
                  <TouchableOpacity
                    style={[styles.iconBtn, { backgroundColor: colors.dangerBg }]}
                    onPress={() => removeTimeAt(idx)}
                  >
                    <Ionicons name="trash-outline" size={22} color={colors.danger} />
                  </TouchableOpacity>
                ) : null}
              </View>
            ))}
            <TouchableOpacity
              style={[styles.addTimeBtn, { borderColor: colors.primary }]}
              onPress={addTimeField}
            >
              <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
              <Text style={[styles.addTimeText, { color: colors.primary, fontFamily: fonts.bodyBold }]}>
                {t('medications.addTime')}
              </Text>
            </TouchableOpacity>

            <Text style={[styles.label, { color: colors.text, fontFamily: fonts.bodyBold, textAlign: isRTL ? 'right' : 'left' }]}>
              {t('medications.mealTiming')}
            </Text>
            <View style={styles.mealGrid}>
              {MEAL_OPTIONS.map((opt) => {
                const selected = mealTiming === opt;
                return (
                  <TouchableOpacity
                    key={opt}
                    style={[
                      styles.mealChip,
                      {
                        backgroundColor: selected ? colors.primary : colors.surface,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => setMealTiming(opt)}
                  >
                    <Text
                      style={[
                        styles.mealChipText,
                        { color: selected ? '#fff' : colors.text, fontFamily: fonts.bodySemiBold },
                      ]}
                    >
                      {t(`meal.${opt}`)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.label, { color: colors.text, fontFamily: fonts.bodyBold, textAlign: isRTL ? 'right' : 'left' }]}>
              {t('medications.remainingPills')}
            </Text>
            <TextInput
              value={remainingPills}
              onChangeText={setRemainingPills}
              keyboardType="number-pad"
              style={[
                styles.input,
                { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, fontFamily: fonts.body, textAlign: isRTL ? 'right' : 'left' },
              ]}
            />

            <Text style={[styles.label, { color: colors.text, fontFamily: fonts.bodyBold, textAlign: isRTL ? 'right' : 'left' }]}>
              {t('medications.renewalDate')}
            </Text>
            <TextInput
              value={renewalDate}
              onChangeText={setRenewalDate}
              placeholder={t('medications.renewalPlaceholder')}
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, fontFamily: fonts.body, textAlign: isRTL ? 'right' : 'left' },
              ]}
            />

            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
              onPress={handleSave}
            >
              <Text style={[styles.saveBtnText, { fontFamily: fonts.bodyBold }]}>
                {t('medications.save')}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '92%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  headerRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
  },
  closeBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    gap: 10,
    paddingBottom: 28,
  },
  label: {
    fontSize: 15,
    marginTop: 6,
  },
  input: {
    minHeight: 50,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  timeRow: {
    gap: 8,
    alignItems: 'center',
  },
  iconBtn: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTimeBtn: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addTimeText: {
    fontSize: 15,
  },
  mealGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mealChip: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mealChipText: {
    fontSize: 14,
  },
  saveBtn: {
    minHeight: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 17,
  },
});
