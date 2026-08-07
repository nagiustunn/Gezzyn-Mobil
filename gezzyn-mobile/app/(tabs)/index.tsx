import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/authStore';
import { useMyTrips } from '@/hooks/useTrips';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import LanguageToggle from '@/components/ui/LanguageToggle';
import ThemeToggle from '@/components/ui/ThemeToggle';
import TripCard from '@/components/trips/TripCard';
import CreateTripModal from '@/components/trips/CreateTripModal';
import { styles } from '@/styles/dashboard.styles';

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const { data: trips, isLoading, refetch, isRefetching } = useMyTrips();
  const { t } = useLanguage();
  const { colors } = useTheme();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const stats = [
    {
      label: 'Aktif gezi',
      value: trips?.length ?? 0,
      icon: 'compass-outline' as const,
    },
    {
      label: 'Toplam mekan',
      value: trips?.reduce((s, t) => s + t.placeCount, 0) ?? 0,
      icon: 'location-outline' as const,
    },
    {
      label: 'Grup üyesi',
      value: trips?.reduce((s, t) => s + t.memberCount, 0) ?? 0,
      icon: 'people-outline' as const,
    },
    {
      label: 'Giriş ücreti',
      value: '—',
      icon: 'ticket-outline' as const,
    },
  ];

  const filteredTrips = trips?.filter((t) =>
    searchQuery
      ? t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.city.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      <View style={[styles.topHeader, { backgroundColor: colors.cardBg, borderBottomColor: colors.border }]}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.[0]}
              {user?.surname?.[0]}
            </Text>
          </View>
          <View>
            <Text style={[styles.greetingText, { color: colors.mutedText }]}>Merhaba,</Text>
            <Text style={[styles.userNameText, { color: colors.text }]}>
              {user?.name} {user?.surname} ✈️
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <LanguageToggle />
          <ThemeToggle />
          <TouchableOpacity style={[styles.iconBtn, { backgroundColor: colors.subCardBg }]}>
            <Ionicons name="notifications-outline" size={20} color={colors.text} />
            <View style={styles.notifDot} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.searchRow}>
          <View style={[styles.searchBar, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Ionicons name="search-outline" size={18} color={colors.mutedText} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder={t('common.searchPlaceholder')}
              placeholderTextColor={colors.mutedText}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity
            style={styles.newTripBtn}
            onPress={() => setShowCreateModal(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.statsGrid}>
          {stats.map((s, i) => (
            <View key={i} style={[styles.statCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
              <View style={styles.statHeader}>
                <Text style={[styles.statLabel, { color: colors.mutedText }]}>{s.label}</Text>
                <Ionicons name={s.icon} size={18} color={colors.primary} />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>{s.value}</Text>
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.mutedText }]}>{t('nav.myTrips')}</Text>
          <TouchableOpacity onPress={() => setShowCreateModal(true)}>
            <Text style={[styles.newTripLink, { color: colors.primary }]}>+ {t('common.newTrip')}</Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : filteredTrips && filteredTrips.length > 0 ? (
          filteredTrips.map((trip) => <TripCard key={trip.id} trip={trip} />)
        ) : (
          <View style={[styles.emptyState, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <View style={[styles.emptyIconBadge, { backgroundColor: colors.subCardBg }]}>
              <Ionicons name="map-outline" size={36} color={colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Henüz gezi yok</Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedText }]}>
              İlk gezini oluştur, arkadaşlarını davet et ve birlikte keşfetmeye başla.
            </Text>
            <TouchableOpacity
              style={styles.emptyActionBtn}
              onPress={() => setShowCreateModal(true)}
            >
              <Text style={styles.emptyActionText}>{t('common.newTrip')}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <CreateTripModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </View>
  );
}
