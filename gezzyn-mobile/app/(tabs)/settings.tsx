import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/authStore';
import { useLogout } from '@/hooks/useAuth';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import LanguageToggle from '@/components/ui/LanguageToggle';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { styles } from '@/styles/settings.styles';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const { t } = useLanguage();
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      <View style={[styles.topHeader, { backgroundColor: colors.cardBg, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>{t('nav.settings')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.profileCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.[0]}
              {user?.surname?.[0]}
            </Text>
          </View>
          <Text style={[styles.profileName, { color: colors.text }]}>
            {user?.name} {user?.surname}
          </Text>
          <Text style={styles.profileUsername}>@{user?.userName}</Text>
          <Text style={[styles.profileEmail, { color: colors.mutedText }]}>{user?.email}</Text>
        </View>

        <View style={[styles.section, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedText }]}>Uygulama Tercihleri</Text>
          <View style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <Ionicons name="language-outline" size={20} color={colors.primary} />
              <Text style={[styles.rowLabel, { color: colors.text }]}>Dil</Text>
            </View>
            <LanguageToggle />
          </View>

          <View style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <Ionicons name="moon-outline" size={20} color={colors.primary} />
              <Text style={[styles.rowLabel, { color: colors.text }]}>Tema</Text>
            </View>
            <ThemeToggle />
          </View>
        </View>

        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => logout.mutate()}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={20} color="#FF6B6B" />
          <Text style={styles.logoutText}>{t('nav.logout')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
