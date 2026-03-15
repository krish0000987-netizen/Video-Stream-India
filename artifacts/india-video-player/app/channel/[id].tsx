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
import { useVideoStore } from '@/store/useVideoStore';
import { formatSubscribers } from '@/utils/formatViews';

type Tab = 'videos' | 'shorts' | 'about';

export default function ChannelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<Tab>('videos');
  const getVideosByChannel = useVideoStore((s) => s.getVideosByChannel);
  const toggleSubscribe = useVideoStore((s) => s.toggleSubscribe);
  const subscribedChannels = useVideoStore((s) => s.subscribedChannels);
  const videos = useVideoStore((s) => s.videos);
  const shorts = useVideoStore((s) => s.shorts);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const channelVideos = getVideosByChannel(id || '');
  const channelShorts = shorts.filter(s => s.uploadedBy === id);
  const channelInfo = [...videos, ...shorts].find(v => v.uploadedBy === id);
  const isSubscribed = subscribedChannels.includes(id || '');

  const currentList = activeTab === 'videos' ? channelVideos : activeTab === 'shorts' ? channelShorts : [];

  const tabs: { key: Tab; label: string }[] = [
    { key: 'videos', label: 'Videos' },
    { key: 'shorts', label: 'Shorts' },
    { key: 'about', label: 'About' },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <TricolorBar />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {channelInfo?.uploaderName || 'Channel'}
        </Text>
      </View>

      <FlatList
        data={activeTab !== 'about' ? currentList : []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <VideoCard video={item} />}
        ListHeaderComponent={
          <>
            <View style={styles.bannerBg} />

            <View style={styles.channelSection}>
              <Avatar
                initials={channelInfo?.uploaderAvatar || 'CH'}
                size={64}
                gradient="saffron"
              />
              <Text style={styles.channelName}>{channelInfo?.uploaderName || 'Channel'}</Text>
              <Text style={styles.channelSubs}>
                {formatSubscribers(channelInfo?.subscribers || 0)} subscribers {'\u00B7'} {channelVideos.length} videos
              </Text>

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
            </View>

            <View style={styles.tabRow}>
              {tabs.map((tab) => (
                <Pressable
                  key={tab.key}
                  style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                  onPress={() => setActiveTab(tab.key)}
                >
                  <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                    {tab.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {activeTab === 'about' && (
              <View style={styles.aboutSection}>
                <Text style={styles.aboutTitle}>About</Text>
                <Text style={styles.aboutText}>
                  Welcome to {channelInfo?.uploaderName || 'this channel'}! We bring you the best content from India.
                  Subscribe for daily updates and entertainment.
                </Text>
                <View style={styles.aboutStats}>
                  <View style={styles.aboutStatItem}>
                    <Ionicons name="eye-outline" size={16} color={colors.saffron} />
                    <Text style={styles.aboutStatText}>Total views: {channelVideos.reduce((sum, v) => sum + v.views, 0).toLocaleString()}</Text>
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
  bannerBg: {
    height: 80,
    backgroundColor: colors.navy,
  },
  channelSection: {
    alignItems: 'center',
    marginTop: -32,
    paddingBottom: 16,
  },
  channelName: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.textPrimary,
    marginTop: 10,
  },
  channelSubs: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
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
    gap: 8,
  },
  emptyText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textMuted,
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
