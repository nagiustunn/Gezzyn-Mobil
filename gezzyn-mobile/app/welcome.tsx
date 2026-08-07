import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import LanguageToggle from '@/components/ui/LanguageToggle';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { styles } from '@/styles/welcome.styles';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useLanguage();
  const { colors } = useTheme();

  const features = [
    {
      icon: 'people' as const,
      title: t('features.jamTitle'),
      desc: t('features.jamDesc'),
      color: '#FFD166',
    },
    {
      icon: 'map' as const,
      title: t('features.routeTitle'),
      desc: t('features.routeDesc'),
      color: '#7B5EA7',
    },
    {
      icon: 'ticket' as const,
      title: t('features.infoTitle'),
      desc: t('features.infoDesc'),
      color: '#FF6B6B',
    },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      <View style={styles.topNavbar}>
        <View style={styles.logoRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="location" size={20} color="#FFFFFF" />
          </View>
          <Text style={[styles.logoText, { color: colors.text }]}>gezzyn</Text>
        </View>

        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <LanguageToggle />
          <ThemeToggle />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.badgeContainer, { backgroundColor: colors.subCardBg, borderColor: colors.border }]}>
          <View style={styles.badgeDot} />
          <Text style={[styles.badgeText, { color: colors.subText }]}>{t('hero.tagline')}</Text>
        </View>

        <Text style={[styles.heroTitle, { color: colors.text }]}>{t('hero.title')}</Text>
        <Text style={[styles.heroSubtitle, { color: colors.mutedText }]}>{t('hero.subtitle')}</Text>

        <View style={styles.featuresContainer}>
          {features.map((f, i) => (
            <View key={i} style={[styles.featureCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
              <View style={[styles.iconBox, { backgroundColor: f.color + '25' }]}>
                <Ionicons name={f.icon} size={22} color={f.color} />
              </View>
              <View style={styles.featureTextContainer}>
                <Text style={[styles.featureTitle, { color: colors.text }]}>{f.title}</Text>
                <Text style={[styles.featureDesc, { color: colors.mutedText }]}>{f.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom + 10, 20), backgroundColor: colors.cardBg, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => router.push('/register' as any)}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryBtnText}>{t('hero.ctaStart')}</Text>
          <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.secondaryBtn, { backgroundColor: colors.subCardBg, borderColor: colors.border }]}
          onPress={() => router.push('/login' as any)}
          activeOpacity={0.85}
        >
          <Text style={[styles.secondaryBtnText, { color: colors.subText }]}>{t('nav.login')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
