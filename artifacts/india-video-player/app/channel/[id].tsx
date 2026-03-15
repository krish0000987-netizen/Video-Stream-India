import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { Avatar } from '@/components/ui/Avatar';
import { TricolorBar } from '@/components/layout/TricolorBar';
import { VideoCard } from '@/components/video/VideoCard';
import { useAuthStore } from '@/store/useAuthStore';
import { useVideoStore } from '@/store/useVideoStore';
import { formatSubscribers } from '@/utils/formatViews';

type Tab = 'videos' | 'shorts' | 'about';

export default function ChannelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<Tab>('videos');
  const user = useAuthStore((s) => s.user);
  const toggleSubscribe = useVideoStore((s) => s.toggleSubscribe);
  const subscribedChannels = useVideoStore((s) => s.subscribedChannels);
  const videos = useVideoStore((s) => s.videos);
  const shorts = useVideoStore((s) => s.shorts);
  const userVideos = useVideoStore((s) => s.userVideos);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const isOwnChannel = id === 'currentUser';

  const channelVideos = isOwnChannel
    ? [...userVideos, ...videos.filter(v => v.uploadedBy === 'currentUser')].filter((v, i, arr) => arr.findIndex(x => x.id === v.id) === i).filter(v => !v.isShort)
    : videos.filter(v => v.uploadedBy === id);

  const channelShorts = isOwnChannel
    ? [...userVideos, ...shorts.filter(v => v.uploadedBy === 'currentUser')].filter((v, i, arr) => arr.findIndex(x => x.id === v.id) === i).filter(v => v.isShort)
    : shorts.filter(s => s.uploadedBy === id);

  const channelInfo = isOwnChannel
    ? null
    : [...videos, ...shorts].find(v => v.uploadedBy === id);

  const channelName = isOwnChannel ? (user?.name || 'Your Channel') : (channelInfo?.uploaderName || 'Channel');
  const channelAvatar = isOwnChannel ? (user?.avatar || 'U') : (channelInfo?.uploaderAvatar || 'CH');
  const channelSubs = isOwnChannel ? (user?.subscribers || 0) : (channelInfo?.subscribers || 0);
  const isSubscribed = subscribedChannels.includes(id || '');

  const currentList = activeTab === 'videos' ? channelVideos : activeTab === 'shorts' ? channelShorts : [];
  const totalVideos = channelVideos.length + channelShorts.length;

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'videos', label: 'Videos', count: channelVideos.length },
    { key: 'shorts', label: 'Shorts', count: channelShorts.length },
    { key: 'about', label: 'About', count: 0 },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <TricolorBar />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {channelName}
        </Text>
        {isOwnChannel && (
          <Pressable style={styles.editChannelBtn} onPress={() => router.push('/edit-profile')}>
            <Ionicons name="pencil-outline" size={16} color={colors.saffron} />
          </Pressable>
        )}
      </View>

      <FlatList
        data={activeTab !== 'about' ? currentList : []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <VideoCard video={item} />}
        ListHeaderComponent={
          <>
            <View style={styles.bannerBg}>
              <View style={styles.bannerGradient}>
                <Ionicons name="play" size={24} color="rgba(255,153,51,0.3)" />
              </View>
            </View>

            <View style={styles.channelSection}>
              <Avatar
                initials={channelAvatar}
                size={72}
                gradient="saffron"
              />
              <Text style={styles.channelName}>{channelName}</Text>
              <Text style={styles.channelSubs}>
                {formatSubscribers(channelSubs)} subscribers {'\u00B7'} {totalVideos} videos
              </Text>

              {isOwnChannel ? (
                <View style={styles.ownChannelActions}>
                  <Pressable
                    style={styles.manageBtn}
                    onPress={() => router.push('/your-videos')}
                  >
                    <Ionicons name="settings-outline" size={16} color={colors.saffron} />
                    <Text style={styles.manageBtnText}>Manage Channel</Text>
                  </Pressable>
                  <Pressable
                    style={styles.uploadChannelBtn}
                    onPress={() => router.push('/(main)/upload')}
                  >
                    <Ionicons name="add" size={16} color={colors.white} />
                    <Text style={styles.uploadChannelBtnText}>Upload</Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  style={[styles.subBtn, isSubscribed && styles.subBtnActive]}
                  onPress={() => {
                    toggleSubscribe(id || '');
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }}
                >
                  <Ionicons
                    name={isSubscribed ? 'notifications' : 'notifications-outline'}
                    size={16}
                    color={colors.white}
                  />
                  <Text style={styles.subBtnText}>
                    {isSubscribed ? 'Subscribed' : 'Subscribe'}
                  </Text>
                </Pressable>
              )}
            </View>

            <View style={styles.tabRow}>
              {tabs.map((tab) => (
                <Pressable
                  key={tab.key}
                  style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                  onPress={() => setActiveTab(tab.key)}
                >
                  <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                    {tab.label}{tab.count > 0 ? ` (${tab.count})` : ''}
                  </Text>
                </Pressable>
              ))}
            </View>

            {activeTab === 'about' && (
              <View style={styles.aboutSection}>
                <Text style={styles.aboutTitle}>About</Text>
                {isOwnChannel && user?.bio ? (
                  <Text style={styles.aboutText}>{user.bio}</Text>
                ) : (
                  <Text style={styles.aboutText}>
                    Welcome to {channelName}! We bring you the best content from India.
                    Subscribe for daily updates and entertainment.
                  </Text>
                )}
                <View style={styles.aboutStats}>
                  <View style={styles.aboutStatItem}>
                    <Ionicons name="eye-outline" size={16} color={colors.saffron} />
                    <Text style={styles.aboutStatText}>
                      Total views: {(channelVideos.reduce((sum, v) => sum + v.views, 0) + channelShorts.reduce((sum, v) => sum + v.views, 0)).toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.aboutStatItem}>
                    <Ionicons name="videocam-outline" size={16} color={colors.saffron} />
                    <Text style={styles.aboutStatText}>Total videos: {totalVideos}</Text>
                  </View>
                  <View style={styles.aboutStatItem}>
                    <Ionicons name="calendar-outline" size={16} color={colors.saffron} />
                    <Text style={styles.aboutStatText}>Joined: January 2025</Text>
                  </View>
                  <View style={styles.aboutStatItem}>
                    <Ionicons name="globe-outline" size={16} color={colors.saffron} />
                    <Text style={styles.aboutStatText}>Language: Hindi, English</Text>
                  </View>
                </View>
              </View>
            )}
          </>
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          activeTab !== 'about' ? (
            <View style={styles.emptyState}>
              <Ionicons name="videocam-off-outline" size={40} color={colors.textMuted} />
              <Text style={styles.emptyText}>No {activeTab} yet</Text>
              {isOwnChannel && (
                <Pressable style={styles.emptyUploadBtn} onPress={() => router.push('/(main)/upload')}>
                  <Ionicons name="add-circle" size={18} color={colors.white} />
                  <Text style={styles.emptyUploadText}>Upload Your First Video</Text>
                </Pressable>
              )}
            </View>
          ) : null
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
    paddingVertical: 10,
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
    fontSize: 16,
    color: colors.textPrimary,
    marginLeft: 4,
  },
  editChannelBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerBg: {
    height: 90,
    backgroundColor: colors.navy,
  },
  bannerGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  channelSection: {
    alignItems: 'center',
    marginTop: -36,
    paddingBottom: 16,
  },
  channelName: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.textPrimary,
    marginTop: 10,
  },
  channelSubs: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  ownChannelActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  manageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.saffron,
  },
  manageBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.saffron,
  },
  uploadChannelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: colors.saffron,
  },
  uploadChannelBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.white,
  },
  subBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.saffron,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 20,
    marginTop: 12,
  },
  subBtnActive: {
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  subBtnText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.white,
  },
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: colors.transparent,
  },
  tabActive: {
    borderBottomColor: colors.saffron,
  },
  tabText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.saffron,
  },
  list: {
    paddingBottom: 40,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    gap: 10,
  },
  emptyText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textMuted,
  },
  emptyUploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.saffron,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 8,
  },
  emptyUploadText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.white,
  },
  aboutSection: {
    padding: 16,
  },
  aboutTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 10,
  },
  aboutText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  aboutStats: {
    gap: 12,
  },
  aboutStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  aboutStatText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
  },
});
