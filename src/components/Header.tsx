import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const insets = useSafeAreaInsets();
  const { colors, fonts, isRTL } = useApp();

  return (
    <LinearGradient
      colors={[colors.primaryDark, colors.primaryLight]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, { paddingTop: Math.max(insets.top, 16) + 12 }]}
    >
      <View style={styles.inner}>
        <Text
          style={[
            styles.title,
            { fontFamily: fonts.title, textAlign: isRTL ? 'right' : 'left' },
          ]}
          accessibilityRole="header"
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[
              styles.subtitle,
              { fontFamily: fonts.body, textAlign: isRTL ? 'right' : 'left' },
            ]}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 22,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  inner: {
    gap: 4,
  },
  title: {
    color: '#ffffff',
    fontSize: 28,
    lineHeight: 36,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 15,
  },
});
