import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { ScheduledDose } from '../types';
import { useApp } from '../context/AppContext';
import { speakMessage } from '../services/speech';
import { openWhatsAppMessage } from '../services/whatsapp';
import { getDaysUntilRenewal } from '../utils/schedule';

interface DoseCardProps {
  dose: ScheduledDose;
  onMarkTaken: () => void;
  onUndo: () => void;
}

export const DoseCard: React.FC<DoseCardProps> = ({ dose, onMarkTaken, onUndo }) => {
  const { t } = useTranslation();
  const { colors, fonts, isRTL, data } = useApp();
  const mealText = t(`meal.${dose.medication.mealTiming}`);
  const daysLeft = getDaysUntilRenewal(dose.medication.renewalDate);
  const lowStock = dose.medication.remainingPills <= 5;
  const renewalSoon = daysLeft !== null && daysLeft <= 7;

  const handleSpeak = () => {
    const msg = t('today.speechMessage', {
      name: dose.medication.name,
      dose: dose.medication.dose,
      meal: mealText,
    });
    speakMessage(msg, data.language);
  };

  const handleNotifyCaregiver = async () => {
    if (!data.caregiver?.phone) {
      Alert.alert(t('common.error'), t('caregiver.noCaregiverWarning'));
      return;
    }
    const msg = t('caregiver.lateWhatsappMessage', {
      caregiver: data.caregiver.name,
      med: dose.medication.name,
      dose: dose.medication.dose,
      time: dose.time,
    });
    await openWhatsAppMessage(data.caregiver.phone, msg);
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: dose.isLate ? colors.dangerBg : colors.surface,
          borderColor: dose.isLate
            ? colors.danger
            : dose.isNext
            ? colors.primaryLight
            : colors.border,
          borderWidth: dose.isLate || dose.isNext ? 2 : 1,
        },
      ]}
    >
      <View style={[styles.topRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <View style={styles.timeBadge}>
          <Text style={[styles.timeText, { color: dose.isLate ? colors.danger : colors.primary, fontFamily: fonts.title }]}>
            {dose.time}
          </Text>
          {dose.isLate ? (
            <View style={[styles.pillTag, { backgroundColor: colors.danger }]}>
              <Text style={[styles.pillTagText, { fontFamily: fonts.bodyBold }]}>
                {t('today.late')}
              </Text>
            </View>
          ) : dose.isNext && !dose.taken ? (
            <View style={[styles.pillTag, { backgroundColor: colors.primary }]}>
              <Text style={[styles.pillTagText, { fontFamily: fonts.bodyBold }]}>
                {t('today.nextDose')}
              </Text>
            </View>
          ) : dose.taken ? (
            <View style={[styles.pillTag, { backgroundColor: colors.success }]}>
              <Text style={[styles.pillTagText, { fontFamily: fonts.bodyBold }]}>
                {t('today.taken')}
              </Text>
            </View>
          ) : null}
        </View>

        <TouchableOpacity
          style={[styles.speakBtn, { backgroundColor: colors.surfaceAlt }]}
          onPress={handleSpeak}
          accessibilityRole="button"
          accessibilityLabel={t('today.speak')}
        >
          <Ionicons name="volume-high" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <Text
        style={[
          styles.medName,
          { color: colors.text, fontFamily: fonts.bodyBold, textAlign: isRTL ? 'right' : 'left' },
        ]}
      >
        {dose.medication.name}
      </Text>
      <Text
        style={[
          styles.medMeta,
          { color: colors.textSecondary, fontFamily: fonts.body, textAlign: isRTL ? 'right' : 'left' },
        ]}
      >
        {dose.medication.dose} • {mealText}
      </Text>

      {lowStock ? (
        <Text
          style={[
            styles.warning,
            { color: colors.warning, fontFamily: fonts.bodySemiBold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          ⚠️ {t('today.stockWarning', { count: dose.medication.remainingPills })}
        </Text>
      ) : null}

      {renewalSoon ? (
        <Text
          style={[
            styles.warning,
            { color: daysLeft < 0 ? colors.danger : colors.warning, fontFamily: fonts.bodySemiBold, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          📅{' '}
          {daysLeft < 0
            ? t('today.renewalExpired')
            : t('today.renewalWarning', { days: daysLeft })}
        </Text>
      ) : null}

      <View style={[styles.actionsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        {dose.taken ? (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, borderWidth: 1 }]}
            onPress={onUndo}
            accessibilityRole="button"
            accessibilityLabel={t('today.undo')}
          >
            <Ionicons name="arrow-undo" size={20} color={colors.text} />
            <Text style={[styles.actionText, { color: colors.text, fontFamily: fonts.bodyBold }]}>
              {t('today.undo')}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.primary }]}
            onPress={onMarkTaken}
            accessibilityRole="button"
            accessibilityLabel={t('today.markTaken')}
          >
            <Ionicons name="checkmark-circle" size={22} color="#fff" />
            <Text style={[styles.actionText, { color: '#fff', fontFamily: fonts.bodyBold }]}>
              {t('today.markTaken')}
            </Text>
          </TouchableOpacity>
        )}

        {dose.isLate ? (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.whatsapp }]}
            onPress={handleNotifyCaregiver}
            accessibilityRole="button"
            accessibilityLabel={t('today.notifyCaregiver')}
          >
            <Ionicons name="logo-whatsapp" size={20} color="#fff" />
            <Text style={[styles.actionText, { color: '#fff', fontFamily: fonts.bodyBold }]}>
              {t('today.notifyCaregiver')}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    gap: 8,
  },
  topRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  timeText: {
    fontSize: 22,
  },
  pillTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  pillTagText: {
    color: '#ffffff',
    fontSize: 12,
  },
  speakBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medName: {
    fontSize: 20,
  },
  medMeta: {
    fontSize: 15,
  },
  warning: {
    fontSize: 14,
  },
  actionsRow: {
    gap: 10,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  actionBtn: {
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flex: 1,
  },
  actionText: {
    fontSize: 16,
  },
});
