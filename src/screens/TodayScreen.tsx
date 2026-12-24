import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/AppContext';
import { buildLast7DaysStats, buildTodaySchedule } from '../utils/schedule';
import { Header } from '../components/Header';
import { ProgressRing } from '../components/ProgressRing';
import { DoseCard } from '../components/DoseCard';
import { StatsChart } from '../components/StatsChart';

interface TodayScreenProps {
  onGoToMedications: () => void;
}

export const TodayScreen: React.FC<TodayScreenProps> = ({ onGoToMedications }) => {
  const { t } = useTranslation();
  const { data, colors, fonts, isRTL, markDoseTaken, undoDoseTaken } = useApp();

  const doses = useMemo(
    () => buildTodaySchedule(data.medications, data.logs),
    [data.medications, data.logs]
  );

  const stats = useMemo(
    () => buildLast7DaysStats(data.medications, data.logs),
    [data.medications, data.logs]
  );

  const total = doses.length;
  const taken = doses.filter((d) => d.taken).length;
  const nextDose = doses.find((d) => d.isNext);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={t('appName')} subtitle={t('appSubtitle')} />
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              flexDirection: isRTL ? 'row-reverse' : 'row',
            },
          ]}
        >
          <ProgressRing
            taken={taken}
            total={total}
            label={t('today.progressLabel', { taken, total })}
          />
          <View style={styles.summaryInfo}>
            <Text style={[styles.summaryTitle, { color: colors.text, fontFamily: fonts.title, textAlign: isRTL ? 'right' : 'left' }]}>
              {t('today.title')}
            </Text>
            <Text style={[styles.summarySub, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold, textAlign: isRTL ? 'right' : 'left' }]}>
              {t('today.progressLabel', { taken, total })}
            </Text>
            {total > 0 && taken === total ? (
              <Text style={[styles.doneText, { color: colors.success, fontFamily: fonts.bodyBold, textAlign: isRTL ? 'right' : 'left' }]}>
                {t('today.allDone')}
              </Text>
            ) : nextDose ? (
              <Text style={[styles.nextText, { color: colors.primary, fontFamily: fonts.bodySemiBold, textAlign: isRTL ? 'right' : 'left' }]}>
                {t('today.nextDose')}: {nextDose.time} — {nextDose.medication.name}
              </Text>
            ) : null}
          </View>
        </View>

        {doses.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: fonts.body }]}>
              {t('today.noDoses')}
            </Text>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
              onPress={onGoToMedications}
            >
              <Text style={[styles.addBtnText, { fontFamily: fonts.bodyBold }]}>
                {t('today.addFirstMed')}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          doses.map((dose) => (
            <DoseCard
              key={dose.id}
              dose={dose}
              onMarkTaken={() => markDoseTaken(dose.medication.id, dose.date, dose.time)}
              onUndo={() => undoDoseTaken(dose.id)}
            />
          ))
        )}

        <StatsChart stats={stats} title={t('today.statsTitle')} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  summaryCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
    alignItems: 'center',
    gap: 16,
  },
  summaryInfo: {
    flex: 1,
    gap: 6,
  },
  summaryTitle: {
    fontSize: 22,
  },
  summarySub: {
    fontSize: 16,
  },
  doneText: {
    fontSize: 15,
  },
  nextText: {
    fontSize: 15,
  },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 14,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  addBtn: {
    minHeight: 50,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    color: '#fff',
    fontSize: 16,
  },
});
