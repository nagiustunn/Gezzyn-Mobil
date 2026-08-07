import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { styles } from '@/styles/discover.styles';

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const { colors } = useTheme();

  const categories = [
    { name: 'Kapadokya', desc: 'Peri bacaları ve sıcak hava balonları', icon: 'cloud-outline' },
    { name: 'İstanbul', desc: 'Tarih, boğaz turu ve lezzet keşfi', icon: 'boat-outline' },
    { name: 'Antalya', desc: 'Antik kentler ve turkuaz sahiller', icon: 'sunny-outline' },
    { name: 'İzmir & Alaçatı', desc: 'Ege kasabaları ve rüzgar sörfü', icon: 'compass-outline' },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      <View style={[styles.topHeader, { backgroundColor: colors.cardBg, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>{t('nav.discover')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.sectionSubtitle, { color: colors.mutedText }]}>Popüler Rota Önerileri</Text>

        {categories.map((c, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.card, { backgroundColor: colors.cardBg, borderColor: colors.border }]}
            activeOpacity={0.8}
          >
            <View style={[styles.cardIconBox, { backgroundColor: colors.subCardBg }]}>
              <Ionicons name={c.icon as any} size={24} color={colors.primary} />
            </View>
            <View style={styles.cardContent}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>{c.name}</Text>
              <Text style={[styles.cardDesc, { color: colors.mutedText }]}>{c.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.mutedText} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}
