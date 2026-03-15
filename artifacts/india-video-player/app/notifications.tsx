import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { Avatar } from '@/components/ui/Avatar';
import { TricolorBar } from '@/components/layout/TricolorBar';

interface Notification {
  id: string;
  fromUserName: string;
  fromUserAvatar: string;
  type: 'comment' | 'like' | 'subscribe' | 'upload';
  message: string;
  isRead: boolean;
  createdAt: string;
}

const sampleNotifications: Notification[] = [
  {
    id: '1',
    fromUserName: 'Cricket Fever',
    fromUserAvatar: 'CF',
    type: 'upload',
    message: 'uploaded a new video: "India vs England - Test Match Day 2"',
    isRead: false,
    createdAt: '2 hours ago',
  },
  {
    id: '2',
    fromUserName: 'Priya Sharma',
    fromUserAvatar: 'PS',
    type: 'comment',
    message: 'commented on your video: "Great content, keep it up!"',
    isRead: false,
    createdAt: '4 hours ago',
  },
  {
    id: '3',
    fromUserName: 'Rahul Kumar',
    fromUserAvatar: 'RK',
    type: 'like',
    message: 'liked your video "Street Food Tour Mumbai"',
    isRead: true,
    createdAt: '1 day ago',
  },
  {
    id: '4',
    fromUserName: 'Comedy Central India',
    fromUserAvatar: 'CC',
    type: 'subscribe',
    message: 'subscribed to your channel',
    isRead: true,
    createdAt: '2 days ago',
  },
  {
    id: '5',
    fromUserName: 'BollyBeats Official',
    fromUserAvatar: 'BB',
    type: 'upload',
    message: 'uploaded a new video: "Top 10 Bollywood Songs 2026"',
    isRead: true,
    createdAt: '3 days ago',
  },
];

const typeIcons = {
  comment: 'chatbubble',
  like: 'heart',
  subscribe: 'person-add',
  upload: 'videocam',
};

const typeColors = {
  comment: colors.green,
  like: colors.live,
  subscribe: colors.saffron,
  upload: colors.navy2,
};

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const renderNotification = ({ item }: { item: Notification }) => (
    <Pressable style={[styles.notifItem, !item.isRead && styles.notifUnread]}>
      <View style={styles.avatarWrap}>
        <Avatar initials={item.fromUserAvatar} size={40} gradient="navy" />
        <View style={[styles.typeIcon, { backgroundColor: typeColors[item.type] }]}>
          <Ionicons name={typeIcons[item.type] as any} size={10} color={colors.white} />
        </View>
      </View>
      <View style={styles.notifContent}>
        <Text style={styles.notifText} numberOfLines={2}>
          <Text style={styles.notifName}>{item.fromUserName} </Text>
          {item.message}
        </Text>
        <Text style={styles.notifTime}>{item.createdAt}</Text>
      </View>
      {!item.isRead && <View style={styles.unreadDot} />}
    </Pressable>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <TricolorBar />
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Notifications</Text>
        <Pressable>
          <Text style={styles.markAllText}>Mark all read</Text>
        </Pressable>
      </View>

      <FlatList
        data={sampleNotifications}
        keyExtractor={(item) => item.id}
        renderItem={renderNotification}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No notifications</Text>
            <Text style={styles.emptySubtitle}>You're all caught up!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.textPrimary,
    marginLeft: 4,
  },
  markAllText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.saffron,
  },
  list: {
    paddingBottom: 40,
  },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  notifUnread: {
    backgroundColor: 'rgba(255,153,51,0.05)',
  },
  avatarWrap: {
    position: 'relative',
  },
  typeIcon: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.bgPrimary,
  },
  notifContent: {
    flex: 1,
  },
  notifText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  notifName: {
    fontFamily: fonts.bold,
    color: colors.textPrimary,
  },
  notifTime: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 3,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.saffron,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
    gap: 8,
  },
  emptyTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  emptySubtitle: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
  },
});
