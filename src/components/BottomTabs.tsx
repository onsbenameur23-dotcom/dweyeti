import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { TabKey } from '../types';
import { useApp } from '../context/AppContext';

interface BottomTabsProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

export const BottomTabs: React.FC<BottomTabsProps> = ({ active, onChange }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, fonts, isRTL } = useApp();

  const items: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'today', label: t('tabs.today'), icon: 'today' },
    { key: 'medications', label: t('tabs.medications'), icon: 'medkit' },
    { key: 'caregiver', label: t('tabs.caregiver'), icon: 'people' },
  ];

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, 10),
          flexDirection: isRTL ? 'row-reverse' : 'row',
        },
      ]}
    >
      {items.map((item) => {
        const isActive = item.key === active;
        const tint = isActive ? colors.primary : colors.textSecondary;
        return (
          <TouchableOpacity
            key={item.key}
            style={styles.tab}
            onPress={() => onChange(item.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={item.label}
          >
            <Ionicons name={isActive ? item.icon : (`${item.icon}-outline` as any)} size={24} color={tint} />
            <Text style={[styles.label, { color: tint, fontFamily: isActive ? fonts.bodyBold : fonts.body }]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  tab: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  label: {
    fontSize: 13,
  },
});
