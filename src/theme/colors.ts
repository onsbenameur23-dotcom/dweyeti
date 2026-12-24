export interface ThemeColors {
  primaryDark: string;
  primary: string;
  primaryLight: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
  whatsapp: string;
  white: string;
}

export const lightColors: ThemeColors = {
  primaryDark: '#14583a',
  primary: '#1f7a52',
  primaryLight: '#2f9b69',
  background: '#f3f7f4',
  surface: '#ffffff',
  surfaceAlt: '#eaf2ed',
  text: '#102419',
  textSecondary: '#445e50',
  border: '#d2e2d8',
  success: '#1b7a4b',
  successBg: '#dff5e9',
  warning: '#9a5b00',
  warningBg: '#fff3d6',
  danger: '#b42318',
  dangerBg: '#fee4e2',
  whatsapp: '#128c7e',
  white: '#ffffff',
};

export const darkColors: ThemeColors = {
  primaryDark: '#0e3d28',
  primary: '#23865a',
  primaryLight: '#2f9b69',
  background: '#0d1712',
  surface: '#16261e',
  surfaceAlt: '#1e3328',
  text: '#eef6f1',
  textSecondary: '#a9c2b5',
  border: '#2c4739',
  success: '#4ade80',
  successBg: '#133522',
  warning: '#fbbf24',
  warningBg: '#3a2a0b',
  danger: '#f87171',
  dangerBg: '#3d1514',
  whatsapp: '#25d366',
  white: '#ffffff',
};

export const getFonts = (isRTL: boolean) => ({
  title: isRTL ? 'NotoSansArabic_700Bold' : 'Fraunces_700Bold',
  body: isRTL ? 'NotoSansArabic_400Regular' : 'NunitoSans_400Regular',
  bodySemiBold: isRTL ? 'NotoSansArabic_600SemiBold' : 'NunitoSans_600SemiBold',
  bodyBold: isRTL ? 'NotoSansArabic_700Bold' : 'NunitoSans_700Bold',
});
