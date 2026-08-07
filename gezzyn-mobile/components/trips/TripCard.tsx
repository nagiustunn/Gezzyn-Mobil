import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { TripDto } from '@/types/trip';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { styles } from '@/styles/tripCard.styles';

const statusConfig: Record<string, { label: string; bg: string; text: string }> = {
  Planning: { label: 'Planlanıyor', bg: '#F4F0FF', text: '#7B5EA7' },
  Active: { label: 'Aktif', bg: '#E6F4EA', text: '#137333' },
  Completed: { label: 'Tamamlandı', bg: '#F1F3F4', text: '#5F6368' },
  Cancelled: { label: 'İptal', bg: '#FCE8E6', text: '#C5221F' },
};

const avatarColors = ['#7B5EA7', '#FF6B6B', '#FFD166', '#378ADD', '#1D9E75'];

export default function TripCard({ trip }: { trip: TripDto }) {
  const router = useRouter();
  const { t } = useLanguage();
  const { colors } = useTheme();
  const s = statusConfig[trip.status] ?? statusConfig.Planning;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.cardBg,
          borderColor: colors.border,
        },
      ]}
      onPress={() => router.push(`/trips/${trip.id}` as any)}
      activeOpacity={0.88}
    >
      <View style={styles.cardHeader}>
        <View style={styles.headerTitleArea}>
          <Text style={styles.cityText}>{trip.city}</Text>
          <Text style={styles.titleText} numberOfLines={1}>
            {trip.title}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: s.bg }]}>
          <Text style={[styles.badgeText, { color: s.text }]}>{s.label}</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="location-outline" size={14} color={colors.primary} />
            <Text style={[styles.statText, { color: colors.subText }]}>
              {trip.placeCount} {t('common.places').toLowerCase()}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="people-outline" size={14} color={colors.primary} />
            <Text style={[styles.statText, { color: colors.subText }]}>
              {trip.memberCount} {t('common.members').toLowerCase()}
            </Text>
          </View>
          {trip.startDate && (
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={14} color={colors.primary} />
              <Text style={[styles.statText, { color: colors.subText }]}>
                {new Date(trip.startDate).toLocaleDateString('tr-TR', {
                  day: 'numeric',
                  month: 'short',
                })}
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.footerRow, { borderTopColor: colors.border }]}>
          <View style={styles.avatarRow}>
            {trip.members.slice(0, 4).map((m, i) => (
              <View
                key={m.userId}
                style={[
                  styles.avatar,
                  {
                    backgroundColor: avatarColors[i % avatarColors.length],
                    marginLeft: i > 0 ? -8 : 0,
                    borderColor: colors.cardBg,
                  },
                ]}
              >
                <Text style={styles.avatarText}>{m.fullName[0]}</Text>
              </View>
            ))}
            {trip.memberCount > 4 && (
              <View style={[styles.avatar, styles.moreAvatar, { backgroundColor: colors.subCardBg, borderColor: colors.cardBg }]}>
                <Text style={[styles.moreAvatarText, { color: colors.subText }]}>+{trip.memberCount - 4}</Text>
              </View>
            )}
          </View>

          <View style={styles.actionRow}>
            <Text style={[styles.actionText, { color: colors.primary }]}>Görüntüle</Text>
            <Ionicons name="chevron-forward" size={14} color={colors.primary} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}
