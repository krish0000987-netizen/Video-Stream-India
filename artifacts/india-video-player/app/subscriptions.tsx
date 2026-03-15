import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { TricolorBar } from '@/components/layout/TricolorBar';
import { Avatar } from '@/components/ui/Avatar';
import { VideoCard } from '@/components/video/VideoCard';
import { useVideoStore } from '@/store/useVideoStore';
import { formatSubscribers } from '@/utils/formatViews';

export default function SubscriptionsScreen() {
  const insets = useSafeAreaInsets();
  const getSubscriptionVideos = useVideoStore((s) => s.getSubscriptionVideos);
  const subscribedChannels = useVideoStore((s) => s.subscribedChannels);
  const videos = useVideoStore((s) => s.videos);
  const shorts = useVideoStore((s) => s.shorts);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const subVideos = getSubscriptionVideos();
  const allVids = [...videos, ...shorts];
  const channels = subscribedChannels.map(id => {
    const vid = allVids.find(v => v.uploadedBy === id);
    return vid ? { id, name: vid.uploaderName, avatar: vid.uploaderAvatar, subs: vid.subscribers } : null;
  }).filter(Boolean);

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <TricolorBar />
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Subscriptions</Text>
      </View>

      {subscribedChannels.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="people-outline" size={56} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No subscriptions yet</Text>
          <Text style={styles.emptySubtitle}>
            Subscribe to channels to see their latest videos here
          </Text>
          <Pressable style={styles.browseBtn} onPress={() => router.push('/trending')}>
            <Text style={styles.browseBtnText}>Browse Trending</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={subVideos}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            <>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.channelRow}
              >
                <Pressable style={styles.allChannelChip}>
                  <Ionicons name="grid" size={14} color={colors.saffron} />
                  <Text style={styles.allChipText}>All</Text>
                </Pressable>
                {channels.map((ch) => ch && (
                  <Pressable
                    key={ch.id}
                    style={styles.channelChip}
                    onPress={() => router.push({ pathname: '/channel/[id]', params: { id: ch.id } })}
                  >
                    <Avatar initials={ch.avatar} size={24} gradient="navy" />
                    <Text style={styles.channelChipText} numberOfLines={1}>{ch.name}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Latest Videos</Text>
                <Text style={styles.sectionCount}>{subVideos.length} videos</Text>
              </View>
            </>
          }
          renderItem={({ item }) => <VideoCard video={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.noVideos}>
              <Text style={styles.noVideosText}>No new videos from your subscriptions</Text>
            </View>
          }
        />
      )}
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
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.textPrimary,
    marginLeft: 4,
  },
  channelRow: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  allChannelChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.saffron,
  },
  allChipText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.white,
  },
  channelChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  channelChipText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.textSecondary,
    maxWidth: 80,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  sectionCount: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  list: {
    paddingBottom: 40,
  },
  noVideos: {
    alignItems: 'center',
    paddingTop: 60,
  },
  noVideosText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textMuted,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 100,
  },
  emptyTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  emptySubtitle: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  browseBtn: {
    backgroundColor: colors.saffron,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 8,
  },
  browseBtnText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.white,
  },
});
