import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Share,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useTripById, useOptimizeRoute } from '@/hooks/useTrips';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { styles } from '@/styles/tripDetail.styles';

type Tab = 'places' | 'map' | 'members' | 'notes';
const avatarColors = ['#7B5EA7', '#FF6B6B', '#FFD166', '#378ADD', '#1D9E75'];

export default function TripDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const { colors } = useTheme();

  const { data: trip, isLoading } = useTripById(id as string);
  const optimizeRoute = useOptimizeRoute(id as string);
  const [activeTab, setActiveTab] = useState<Tab>('places');
  const [notesText, setNotesText] = useState('');

  if (isLoading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!trip) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.mutedText }]}>Gezi bulunamadı.</Text>
      </View>
    );
  }

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Gezzyn davet kodu ile tripime katıl: ${trip.inviteCode}`,
      });
    } catch {}
  };

  const initialRegion = {
    latitude: trip.placeVisits?.[0]?.latitude || 38.9637,
    longitude: trip.placeVisits?.[0]?.longitude || 35.2433,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  };

  const coordinates = trip.placeVisits
    .filter((pv) => pv.latitude !== null && pv.longitude !== null)
    .map((pv) => ({
      latitude: pv.latitude!,
      longitude: pv.longitude!,
    }));

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      <View style={[styles.topNavbar, { backgroundColor: colors.cardBg }]}>
        <TouchableOpacity style={[styles.backBtn, { backgroundColor: colors.subCardBg }]} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>

        <Text style={[styles.navTitle, { color: colors.text }]} numberOfLines={1}>
          {trip.title}
        </Text>

        <View style={styles.navActions}>
          <TouchableOpacity style={[styles.shareBtn, { backgroundColor: colors.subCardBg }]} onPress={handleShare}>
            <Ionicons name="share-social-outline" size={18} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.headerBanner}>
        <Text style={styles.cityBadge}>{trip.city}, Türkiye</Text>
        <Text style={styles.tripTitle}>{trip.title}</Text>

        <View style={styles.bannerStats}>
          <View style={styles.statBadge}>
            <Ionicons name="location" size={12} color="#7B5EA7" />
            <Text style={styles.statBadgeText}>{trip.placeCount} mekan</Text>
          </View>
          <View style={styles.statBadge}>
            <Ionicons name="people" size={12} color="#7B5EA7" />
            <Text style={styles.statBadgeText}>{trip.memberCount} kişi</Text>
          </View>
          <View style={styles.statBadge}>
            <Ionicons name="ticket" size={12} color="#FF6B6B" />
            <Text style={styles.statBadgeText}>350₺ giriş</Text>
          </View>
        </View>

        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.optimizeBtn}
            onPress={() => optimizeRoute.mutate('Drive')}
            disabled={optimizeRoute.isPending}
          >
            <Ionicons name="git-network-outline" size={16} color="#FFFFFF" />
            <Text style={styles.actionBtnText}>
              {optimizeRoute.isPending ? 'Hesaplanıyor...' : t('common.optimizeRoute')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.jamBtn}
            onPress={() => router.push(`/trips/${trip.id}/jam` as any)}
          >
            <Ionicons name="flash" size={16} color="#7A5C00" />
            <Text style={styles.jamBtnText}>{t('common.jamMode')}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.tabBar, { backgroundColor: colors.cardBg, borderBottomColor: colors.border }]}>
        {(['places', 'map', 'members', 'notes'] as Tab[]).map((tab) => {
          const labels: Record<Tab, string> = {
            places: t('common.places'),
            map: 'Harita',
            members: t('common.members'),
            notes: t('common.notes'),
          };

          return (
            <TouchableOpacity
              key={tab}
              style={[styles.tabItem, activeTab === tab && { borderBottomColor: colors.primary }]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabItemText,
                  { color: colors.mutedText },
                  activeTab === tab && { color: colors.primary, fontWeight: '700' },
                ]}
              >
                {labels[tab]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.contentArea}>
        {activeTab === 'places' && (
          <ScrollView contentContainerStyle={styles.scrollPadding}>
            {trip.placeVisits && trip.placeVisits.length > 0 ? (
              trip.placeVisits.map((pv, idx) => (
                <View key={pv.id || idx} style={[styles.placeCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
                  <View style={styles.orderBadge}>
                    <Text style={styles.orderText}>{pv.order || idx + 1}</Text>
                  </View>
                  <View style={styles.placeInfo}>
                    <Text style={[styles.placeName, { color: colors.text }]}>{pv.placeName}</Text>
                    {pv.placeAddress && (
                      <Text style={[styles.placeAddress, { color: colors.mutedText }]}>{pv.placeAddress}</Text>
                    )}
                  </View>
                  {pv.hasEntranceFee && pv.entranceFeeAmount && (
                    <View style={styles.feeBadge}>
                      <Text style={styles.feeText}>{pv.entranceFeeAmount}₺</Text>
                    </View>
                  )}
                </View>
              ))
            ) : (
              <View style={styles.emptyBox}>
                <Text style={[styles.emptyBoxText, { color: colors.mutedText }]}>Henüz mekan eklenmedi.</Text>
              </View>
            )}
          </ScrollView>
        )}

        {activeTab === 'map' && (
          <View style={styles.mapContainer}>
            <MapView style={styles.map} initialRegion={initialRegion}>
              {coordinates.map((c, i) => (
                <Marker
                  key={i}
                  coordinate={c}
                  title={trip.placeVisits[i]?.placeName}
                />
              ))}
              {coordinates.length > 1 && (
                <Polyline
                  coordinates={coordinates}
                  strokeColor={colors.primary}
                  strokeWidth={4}
                />
              )}
            </MapView>
          </View>
        )}

        {activeTab === 'members' && (
          <ScrollView contentContainerStyle={styles.scrollPadding}>
            <View style={[styles.inviteBox, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
              <Text style={[styles.inviteTitle, { color: colors.mutedText }]}>Grup Davet Kodu</Text>
              <Text style={styles.inviteCode}>{trip.inviteCode}</Text>
            </View>

            <Text style={[styles.subTitle, { color: colors.mutedText }]}>Katılımcılar ({trip.members?.length})</Text>

            {trip.members?.map((m, i) => (
              <View key={m.userId} style={[styles.memberCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
                <View
                  style={[
                    styles.memberAvatar,
                    { backgroundColor: avatarColors[i % avatarColors.length] },
                  ]}
                >
                  <Text style={styles.memberAvatarText}>{m.fullName[0]}</Text>
                </View>
                <View style={styles.memberInfo}>
                  <Text style={[styles.memberName, { color: colors.text }]}>{m.fullName}</Text>
                  <Text style={[styles.memberRole, { color: colors.mutedText }]}>@{m.userName}</Text>
                </View>
                <View style={[styles.roleBadge, { backgroundColor: colors.subCardBg }]}>
                  <Text style={[styles.roleBadgeText, { color: colors.primary }]}>{m.role}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        )}

        {activeTab === 'notes' && (
          <View style={styles.notesContainer}>
            <TextInput
              style={[
                styles.notesInput,
                {
                  backgroundColor: colors.cardBg,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="Gezi notlarınızı buraya yazın..."
              placeholderTextColor={colors.mutedText}
              multiline
              value={notesText}
              onChangeText={setNotesText}
            />
          </View>
        )}
      </View>
    </View>
  );
}
