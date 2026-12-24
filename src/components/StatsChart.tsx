import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DayStat } from '../types';
import { useApp } from '../context/AppContext';

interface StatsChartProps {
  stats: DayStat[];
  title: string;
}

export const StatsChart: React.FC<StatsChartProps> = ({ stats, title }) => {
  const { colors, fonts, isRTL } = useApp();

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text
        style={[
          styles.title,
          { color: colors.text, fontFamily: fonts.bodyBold, textAlign: isRTL ? 'right' : 'left' },
        ]}
      >
        {title}
      </Text>
      <View style={[styles.barsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        {stats.map((day) => {
          const heightPct = Math.max(8, Math.round(day.ratio * 100));
          return (
            <View key={day.date} style={styles.barCol}>
              <Text style={[styles.ratioText, { color: colors.textSecondary, fontFamily: fonts.body }]}>
                {day.taken}/{day.total}
              </Text>
              <View style={[styles.barTrack, { backgroundColor: colors.surfaceAlt }]}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${heightPct}%`,
                      backgroundColor: day.ratio >= 1 ? colors.success : colors.primaryLight,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.dayLabel, { color: colors.text, fontFamily: fonts.bodySemiBold }]}>
                {day.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginTop: 12,
  },
  title: {
    fontSize: 17,
    marginBottom: 14,
  },
  barsRow: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  ratioText: {
    fontSize: 11,
  },
  barTrack: {
    width: 24,
    height: 76,
    borderRadius: 12,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 12,
  },
  dayLabel: {
    fontSize: 13,
  },
});
