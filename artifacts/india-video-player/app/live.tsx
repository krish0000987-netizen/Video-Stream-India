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
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { TricolorBar } from '@/components/layout/TricolorBar';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { useVideoStore } from '@/store/useVideoStore';
import { formatViews } from '@/utils/formatViews';

interface LiveStream {
  id: string;
  title: string;
  streamerName: string;
  streamerAvatar: string;
  thumbnailUrl: string;
  viewerCount: number;
  category: string;
  startedAgo: string;
}

const sampleLiveStreams: LiveStream[] = [
  {
    id: 'live1',
    title: 'IPL 2026 Live - Mumbai vs Chennai Super Kings',
    streamerName: 'Cricket Fever',
    streamerAvatar: 'CF',
    thumbnailUrl: 'https://picsum.photos/seed/live1/640/360',
    viewerCount: 45200,
    category: 'Cricket',
    startedAgo: '2h ago',
  },
  {
    id: 'live2',
    title: 'Live Ganga Aarti - Varanasi Dashashwamedh Ghat',
    streamerName: 'Spiritual India',
    streamerAvatar: 'SI',
    thumbnailUrl: 'https://picsum.photos/seed/live2/640/360',
    viewerCount: 12800,
    category: 'Devotional',
    startedAgo: '45m ago',
  },
  {
    id: 'live3',
    title: 'Breaking News - Parliament Budget Session Live',
    streamerName: 'India Today Live',
    streamerAvatar: 'IT',
    thumbnailUrl: 'https://picsum.photos/seed/live3/640/360',
    viewerCount: 89000,
    category: 'News',
    startedAgo: '3h ago',
  },
  {
    id: 'live4',
    title: 'Live Cooking - Authentic Hyderabadi Biryani',
    streamerName: 'Foodie India',
    streamerAvatar: 'FI',
    thumbnailUrl: 'https://picsum.photos/seed/live4/640/360',
    viewerCount: 5600,
    category: 'Food',
    startedAgo: '30m ago',
  },
  {
    id: 'live5',
    title: 'Night Coding Session - Building with React Native',
    streamerName: 'Tech Guru India',
    streamerAvatar: 'TG',
    thumbnailUrl: 'https://picsum.photos/seed/live5/640/360',
    viewerCount: 3400,
    category: 'Tech',
    startedAgo: '1h ago',
  },
];

export default function LiveScreen() {
  const insets = useSafeAreaInsets();
  const getLiveVideos = useVideoStore((s) => s.getLiveVideos);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const liveVideosFromStore = getLiveVideos();

  const renderLiveCard = ({ item }: { item: LiveStream }) => (
    <Pressable
      style={styles.liveCard}
      onPress={() => router.push({ pathname: '/player/[id]', params: { id: '3' } })}
    >
      <View style={styles.thumbWrap}>
        <Image source={{ uri: item.thumbnailUrl }} style={styles.thumb} contentFit="cover" />
        <View style={styles.liveOverlay}>
          <View style={styles.liveBadge}>
            <View style={styles.liveRedDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
          <View style={styles.viewerBadge}>
            <Ionicons name="eye" size={12} color={colors.white} />
            <Text style={styles.viewerText}>{formatViews(item.viewerCount).replace(' views', '')}</Text>
          </View>
        </View>
        <View style={styles.playOverlay}>
          <Ionicons name="play" size={24} color={colors.white} />
        </View>
      </View>
      <View style={styles.liveInfo}>
        <Avatar initials={item.streamerAvatar} size={32} gradient="green" />
        <View style={styles.liveInfoText}>
          <Text style={styles.liveTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.liveChannel}>{item.streamerName} {'\u00B7'} Started {item.startedAgo}</Text>
        </View>
      </View>
    </Pressable>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <TricolorBar />
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <View style={styles.liveHeaderIcon}>
          <View style={styles.headerRedDot} />
          <Text style={styles.headerTitle}>Live Now</Text>
        </View>
      </View>

      <View style={styles.activeCount}>
        <Text style={styles.activeText}>{sampleLiveStreams.length} streams active now</Text>
      </View>

      <FlatList
        data={sampleLiveStreams}
        keyExtractor={(item) => item.id}
        renderItem={renderLiveCard}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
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
  liveHeaderIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerRedDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.live,
  },
  headerTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  activeCount: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  activeText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.live,
  },
  list: {
    paddingBottom: 40,
    paddingHorizontal: 14,
    gap: 14,
  },
  liveCard: {
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbWrap: {
    height: 180,
    position: 'relative',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  liveOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.live,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  liveRedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.white,
  },
  liveText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: 0.8,
  },
  viewerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  viewerText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.white,
  },
  playOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -22,
    marginLeft: -22,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,153,51,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 3,
  },
  liveInfo: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
  },
  liveInfoText: {
    flex: 1,
  },
  liveTitle: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 18,
    marginBottom: 4,
  },
  liveChannel: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
  },
});
