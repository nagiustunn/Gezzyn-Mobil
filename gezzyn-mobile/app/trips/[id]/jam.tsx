import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTripById } from '@/hooks/useTrips';
import { useAuthStore } from '@/store/authStore';
import { useTripHub } from '@/hooks/useTripHub';
import { useTripStore } from '@/store/tripStore';
import { useTheme } from '@/context/ThemeContext';
import { styles } from '@/styles/jam.styles';

const avatarColors = ['#7B5EA7', '#FF6B6B', '#FFD166', '#378ADD', '#1D9E75'];

export default function JamScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);
  const { colors } = useTheme();

  const { data: trip } = useTripById(id as string);
  const accessToken = useAuthStore((s) => s.accessToken) ?? '';

  const [message, setMessage] = useState('');
  const { isConnected, activeMembers, sendMessage, notifyTyping } = useTripHub(
    id as string,
    accessToken
  );

  const activities = useTripStore((s) => s.activities);
  const typingUsers = useTripStore((s) => s.typingUsers);
  const clearActivities = useTripStore((s) => s.clearActivities);

  useEffect(() => () => clearActivities(), []);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [activities]);

  const handleSend = () => {
    if (!message.trim()) return;
    sendMessage(message.trim());
    setMessage('');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}
    >
      <View style={[styles.topNavbar, { backgroundColor: colors.cardBg, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={[styles.backBtn, { backgroundColor: colors.subCardBg }]} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.titleArea}>
          <Text style={styles.sessionBadge}>CANLI JAM OTURUMU</Text>
          <Text style={[styles.tripTitle, { color: colors.text }]} numberOfLines={1}>
            {trip?.title ?? 'Gezi'}
          </Text>
        </View>

        <View
          style={[
            styles.connectionBadge,
            isConnected ? styles.connectedBg : { backgroundColor: colors.subCardBg },
          ]}
        >
          <View
            style={[
              styles.statusDot,
              isConnected ? styles.connectedDot : { backgroundColor: colors.mutedText },
            ]}
          />
          <Text style={[styles.connectionText, { color: colors.text }]}>
            {isConnected ? `${activeMembers.length} aktif` : '...'}
          </Text>
        </View>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.feedArea}
        contentContainerStyle={styles.feedContent}
      >
        {activities.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={40} color={colors.primary} />
            <Text style={[styles.emptyStateTitle, { color: colors.text }]}>Canlı Oturum Başladı</Text>
            <Text style={[styles.emptyStateSubtitle, { color: colors.mutedText }]}>
              Grup üyeleriniz geldikçe ve mesaj attıkça anlık akış burada görünecek.
            </Text>
          </View>
        ) : (
          activities.map((a, i) =>
            a.userId === 'system' ? (
              <View key={i} style={[styles.systemMessage, { backgroundColor: colors.subCardBg }]}>
                <Ionicons name="git-commit-outline" size={14} color={colors.primary} />
                <Text style={[styles.systemText, { color: colors.subText }]}>{a.message}</Text>
              </View>
            ) : (
              <View key={i} style={styles.userMessageRow}>
                <View
                  style={[
                    styles.avatar,
                    {
                      backgroundColor:
                        avatarColors[
                          activities.filter((x) => x.userName === a.userName).indexOf(a) %
                            avatarColors.length
                        ],
                    },
                  ]}
                >
                  <Text style={styles.avatarText}>{a.userName[0]}</Text>
                </View>
                <View style={[styles.messageBubble, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
                  <Text style={[styles.senderName, { color: colors.primary }]}>{a.userName}</Text>
                  <Text style={[styles.messageContent, { color: colors.text }]}>{a.message}</Text>
                  <Text style={[styles.messageTime, { color: colors.mutedText }]}>
                    {a.time.toLocaleTimeString('tr-TR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              </View>
            )
          )
        )}

        {typingUsers.length > 0 && (
          <Text style={[styles.typingText, { color: colors.mutedText }]}>
            {typingUsers.join(', ')} yazıyor...
          </Text>
        )}
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.cardBg, borderTopColor: colors.border }]}>
        <TextInput
          style={[
            styles.messageInput,
            {
              backgroundColor: colors.inputBg,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
          placeholder="Mesaj yaz veya mekan adı gönder..."
          placeholderTextColor={colors.mutedText}
          value={message}
          onChangeText={(text) => {
            setMessage(text);
            notifyTyping();
          }}
          onSubmitEditing={handleSend}
        />
        <TouchableOpacity
          style={[styles.sendBtn, !message.trim() && styles.disabledSendBtn]}
          onPress={handleSend}
          disabled={!message.trim()}
        >
          <Ionicons name="send" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
