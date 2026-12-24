import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/AppContext';
import { Medication } from '../types';
import { Header } from '../components/Header';
import { MedicationModal } from '../components/MedicationModal';
import { getDaysUntilRenewal } from '../utils/schedule';

export const MedicationsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { data, colors, fonts, isRTL, addMedication, updateMedication, deleteMedication } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Medication | null>(null);

  const openAdd = () => {
    setEditing(null);
    setModalVisible(true);
  };

  const openEdit = (med: Medication) => {
    setEditing(med);
    setModalVisible(true);
  };

  const handleSave = (payload: Omit<Medication, 'id' | 'createdAt'>, existingId?: string) => {
    if (existingId && editing) {
      updateMedication({ ...editing, ...payload });
    } else {
      addMedication(payload);
    }
  };

  const confirmDelete = (med: Medication) => {
    Alert.alert(t('medications.delete'), t('medications.deleteConfirm', { name: med.name }), [
      { text: t('medications.cancel'), style: 'cancel' },
      { text: t('medications.delete'), style: 'destructive', onPress: () => deleteMedication(med.id) },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={t('medications.title')} />
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          onPress={openAdd}
          accessibilityRole="button"
          accessibilityLabel={t('medications.add')}
        >
          <Ionicons name="add-circle" size={24} color="#fff" />
          <Text style={[styles.addBtnText, { fontFamily: fonts.bodyBold }]}>
            {t('medications.add')}
          </Text>
        </TouchableOpacity>

        {data.medications.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: fonts.body }]}>
              {t('medications.empty')}
            </Text>
          </View>
        ) : (
          data.medications.map((med) => {
            const lowStock = med.remainingPills <= 5;
            const daysLeft = getDaysUntilRenewal(med.renewalDate);
            const renewalSoon = daysLeft !== null && daysLeft <= 7;

            return (
              <View
                key={med.id}
                style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <View style={[styles.rowBetween, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                  <Text style={[styles.name, { color: colors.text, fontFamily: fonts.title }]}>
                    {med.name}
                  </Text>
                  <View style={[styles.iconActions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                    <TouchableOpacity
                      style={[styles.iconBtn, { backgroundColor: colors.surfaceAlt }]}
                      onPress={() => openEdit(med)}
                      accessibilityLabel={t('medications.edit')}
                    >
                      <Ionicons name="create-outline" size={22} color={colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.iconBtn, { backgroundColor: colors.dangerBg }]}
                      onPress={() => confirmDelete(med)}
                      accessibilityLabel={t('medications.delete')}
                    >
                      <Ionicons name="trash-outline" size={22} color={colors.danger} />
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={[styles.meta, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold, textAlign: isRTL ? 'right' : 'left' }]}>
                  {med.dose} • {t(`meal.${med.mealTiming}`)}
                </Text>
                <Text style={[styles.times, { color: colors.primary, fontFamily: fonts.bodyBold, textAlign: isRTL ? 'right' : 'left' }]}>
                  ⏰ {med.times.join('  •  ')}
                </Text>
                <Text
                  style={[
                    styles.meta,
                    { color: lowStock ? colors.warning : colors.textSecondary, fontFamily: lowStock ? fonts.bodyBold : fonts.body, textAlign: isRTL ? 'right' : 'left' },
                  ]}
                >
                  {lowStock ? '⚠️ ' : '💊 '}
                  {t('medications.pillsLeft', { count: med.remainingPills })}
                </Text>
                {med.renewalDate ? (
                  <Text
                    style={[
                      styles.meta,
                      { color: renewalSoon ? colors.danger : colors.textSecondary, fontFamily: renewalSoon ? fonts.bodyBold : fonts.body, textAlign: isRTL ? 'right' : 'left' },
                    ]}
                  >
                    📅 {t('medications.renewsOn', { date: med.renewalDate })}
                  </Text>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>

      <MedicationModal
        visible={modalVisible}
        editing={editing}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32, gap: 12 },
  addBtn: {
    minHeight: 54,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  addBtnText: { color: '#fff', fontSize: 17 },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
  },
  emptyText: { fontSize: 16 },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  rowBetween: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: { fontSize: 20, flex: 1 },
  iconActions: { gap: 8 },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: { fontSize: 15 },
  times: { fontSize: 16 },
});
