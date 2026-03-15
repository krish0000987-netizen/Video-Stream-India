import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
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
import Toast from 'react-native-toast-message';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { TricolorBar } from '@/components/layout/TricolorBar';
import { useAuthStore } from '@/store/useAuthStore';
import { useVideoStore } from '@/store/useVideoStore';
import { formatViews } from '@/utils/formatViews';
import { formatTimeAgo } from '@/utils/formatTime';
import { Image } from 'expo-image';

type Tab = 'videos' | 'shorts' | 'analytics';

export default function YourVideosScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<Tab>('videos');
  const user = useAuthStore((s) => s.user);
  const userVideos = useVideoStore((s) => s.userVideos);
  const deleteUserVideo = useVideoStore((s) => s.deleteUserVideo);
  const videos = useVideoStore((s) => s.videos);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const myVideos = userVideos.filter(v => !v.isShort);
  const myShorts = userVideos.filter(v => v.isShort);

  const totalViews = userVideos.reduce((sum, v) => sum + v.views, 0);
  const totalLikes = userVideos.reduce((sum, v) => sum + v.likes, 0);

  const handleDelete = (videoId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    deleteUserVideo(videoId);
    Toast.show({ type: 'success', text1: 'Video deleted' });
  };

  const stats = [
    { label: 'Videos', value: userVideos.length.toString(), icon: 'videocam-outline', color: colors.saffron },
    { label: 'Views', value: formatViews(totalViews).replace(' views', ''), icon: 'eye-outline', color: colors.green },
    { label: 'Likes', value: totalLikes.toString(), icon: 'heart-outline', color: colors.live },
    { label: 'Subscribers', value: user?.subscribers?.toString() || '0', icon: 'people-outline', color: colors.navy2 },
  ];

  const tabs: { key: Tab; label: string }[] = [
    { key: 'videos', label: `Videos (${myVideos.length})` },
    { key: 'shorts', label: `Shorts (${myShorts.length})` },
    { key: 'analytics', label: 'Analytics' },
  ];

  const currentList = activeTab === 'videos' ? myVideos : activeTab === 'shorts' ? myShorts : [];

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <TricolorBar />
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Your Channel</Text>
        <Pressable
          style={styles.uploadBtn}
          onPress={() => router.push('/(main)/upload')}
        >
          <Ionicons name="add" size={18} color={colors.white} />
          <Text style={styles.uploadBtnText}>Upload</Text>
        </Pressable>
      </View>

      <FlatList
        data={activeTab === 'analytics' ? [] : currentList}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <>
            <View style={styles.statsRow}>
              {stats.map((stat) => (
                <View key={stat.label} style={styles.statCard}>
                  <Ionicons name={stat.icon as any} size={18} color={stat.color} />
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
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

            {activeTab === 'analytics' && (
              <View style={styles.analyticsSection}>
                <View style={styles.analyticCard}>
                  <Text style={styles.analyticTitle}>Performance Overview</Text>
                  <View style={styles.analyticRow}>
                    <View style={styles.analyticItem}>
                      <Text style={styles.analyticValue}>{formatViews(totalViews)}</Text>
                      <Text style={styles.analyticLabel}>Total Views</Text>
                    </View>
                    <View style={styles.analyticItem}>
                      <Text style={styles.analyticValue}>{userVideos.length}</Text>
                      <Text style={styles.analyticLabel}>Total Videos</Text>
                    </View>
                  </View>
                  <View style={styles.analyticRow}>
                    <View style={styles.analyticItem}>
                      <Text style={styles.analyticValue}>{totalLikes}</Text>
                      <Text style={styles.analyticLabel}>Total Likes</Text>
                    </View>
                    <View style={styles.analyticItem}>
                      <Text style={styles.analyticValue}>{user?.subscribers || 0}</Text>
                      <Text style={styles.analyticLabel}>Subscribers</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.analyticCard}>
                  <Text style={styles.analyticTitle}>Channel Tips</Text>
                  <Text style={styles.tipText}>Upload consistently to grow your audience</Text>
                  <Text style={styles.tipText}>Use trending tags and engaging thumbnails</Text>
                  <Text style={styles.tipText}>Respond to comments to build community</Text>
                </View>
              </View>
            )}
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.videoRow}>
            <Pressable
              style={styles.videoThumbWrap}
              onPress={() => router.push({ pathname: '/player/[id]', params: { id: item.id } })}
            >
              <Image source={{ uri: item.thumbnailUrl }} style={styles.videoThumb} contentFit="cover" />
            </Pressable>
            <View style={styles.videoInfo}>
              <Text style={styles.videoTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.videoMeta}>
                {formatViews(item.views)} {'\u00B7'} {formatTimeAgo(item.createdAt)}
              </Text>
              <View style={styles.videoActions}>
                <Pressable
                  style={styles.videoActionBtn}
                  onPress={() => router.push({ pathname: '/player/[id]', params: { id: item.id } })}
                >
                  <Ionicons name="pencil-outline" size={14} color={colors.textSecondary} />
                </Pressable>
                <Pressable style={styles.videoActionBtn} onPress={() => handleDelete(item.id)}>
                  <Ionicons name="trash-outline" size={14} color={colors.live} />
                </Pressable>
              </View>
            </View>
          </View>
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          activeTab !== 'analytics' ? (
            <View style={styles.emptyState}>
              <Ionicons name="videocam-off-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyTitle}>No {activeTab} uploaded yet</Text>
              <Text style={styles.emptySubtitle}>Start creating to grow your channel!</Text>
              <Pressable style={styles.createBtn} onPress={() => router.push('/(main)/upload')}>
                <Ionicons name="add-circle" size={18} color={colors.white} />
                <Text style={styles.createBtnText}>Create Video</Text>
              </Pressable>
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
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.saffron,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
  },
  uploadBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.white,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 8,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  statLabel: {
    fontFamily: fonts.regular,
    fontSize: 9,
    color: colors.textMuted,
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
    fontSize: 12,
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.saffron,
  },
  list: {
    paddingBottom: 40,
  },
  videoRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  videoThumbWrap: {
    width: 120,
    height: 70,
    borderRadius: 8,
    overflow: 'hidden',
  },
  videoThumb: {
    width: '100%',
    height: '100%',
  },
  videoInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  videoTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 18,
    marginBottom: 3,
  },
  videoMeta: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
    marginBottom: 6,
  },
  videoActions: {
    flexDirection: 'row',
    gap: 12,
  },
  videoActionBtn: {
    padding: 4,
  },
  analyticsSection: {
    padding: 14,
    gap: 14,
  },
  analyticCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  analyticTitle: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  analyticRow: {
    flexDirection: 'row',
    gap: 12,
  },
  analyticItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: colors.bgSecondary,
  },
  analyticValue: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.saffron,
  },
  analyticLabel: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
  },
  tipText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
    paddingLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 12,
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
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.saffron,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 8,
  },
  createBtnText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.white,
  },
});
