import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useApp } from '../context/AppContext';

interface ProgressRingProps {
  taken: number;
  total: number;
  label: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({ taken, total, label }) => {
  const { colors, fonts } = useApp();
  const size = 128;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.min(1, taken / total) : 0;
  const strokeDashoffset = circumference * (1 - ratio);

  return (
    <View
      style={styles.wrapper}
      accessible
      accessibilityLabel={label}
      accessibilityRole="progressbar"
    >
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.surfaceAlt}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.primaryLight}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={`${strokeDashoffset}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          fill="none"
        />
      </Svg>
      <View style={styles.center}>
        <Text style={[styles.count, { color: colors.text, fontFamily: fonts.title }]}>
          {taken}/{total}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: 128,
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    fontSize: 28,
  },
});
