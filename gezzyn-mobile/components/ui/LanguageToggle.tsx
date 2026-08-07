import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { styles } from '@/styles/languageToggle.styles';

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const { colors } = useTheme();

  const toggleLanguage = () => {
    setLanguage(language === 'tr' ? 'en' : 'tr');
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: colors.subCardBg,
          borderColor: colors.border,
        },
      ]}
      onPress={toggleLanguage}
      activeOpacity={0.7}
    >
      <Text style={[styles.text, { color: colors.primary }]}>{language.toUpperCase()}</Text>
    </TouchableOpacity>
  );
}
