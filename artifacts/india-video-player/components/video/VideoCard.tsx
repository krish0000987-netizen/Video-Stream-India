import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { type VideoData } from '@/constants/data';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { formatDuration } from '@/utils/formatTime';
import { formatTimeAgo } from '@/utils/formatTime';
import { formatViews } from '@/utils/formatViews';

interface VideoCardProps {
  video: VideoData;
  variant?: 'featured' | 'list' | 'mini';
}

export function VideoCard({ video, variant = 'list' }: VideoCardProps) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/player/[id]', params: { id: video.id } });
  };

  if (variant === 'featured') {
    return (
      <Pressable onPress={handlePress} style={styles.featuredContainer}>
        <View style={styles.thumbContainer}>
          <Image source={{ uri: video.thumbnailUrl }} style={styles.featuredThumb} contentFit="cover" />
          <View style={styles.playCircle}>
            <Ionicons name="play" size={18} color={colors.white} />
          </View>
          {video.isLive && (
            <View style={styles.liveBadge}>
              <Badge text="LIVE" variant="live" />
            </View>
          )}
          <View style={styles.durationBadge}>
            <Badge text={formatDuration(video.duration)} />
          </View>
        </View>
        <View style={styles.featuredInfo}>
          <Text style={styles.featuredTitle} numberOfLines={2}>{video.title}</Text>
          <View style={styles.meta}>
            <Text style={styles.metaText}>{video.uploaderName}</Text>
            <View style={styles.dot} />
            <Text style={styles.metaText}>{formatViews(video.views)}</Text>
            <View style={styles.dot} />
            <Text style={styles.metaText}>{formatTimeAgo(video.createdAt)}</Text>
          </View>
        </View>
      </Pressable>
    );
  }

  if (variant === 'mini') {
    return (
      <Pressable onPress={handlePress} style={styles.miniContainer}>
        <View style={styles.miniThumbWrap}>
          <Image source={{ uri: video.thumbnailUrl }} style={styles.miniThumb} contentFit="cover" />
          <View style={styles.miniDur}>
            <Badge text={formatDuration(video.duration)} />
          </View>
        </View>
        <View style={styles.miniInfo}>
          <Text style={styles.miniTitle} numberOfLines={2}>{video.title}</Text>
          <Text style={styles.miniChannel}>{video.uploaderName}</Text>
          <Text style={styles.miniViews}>{formatViews(video.views)}</Text>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable onPress={handlePress} style={styles.listContainer}>
      <View style={styles.listThumbWrap}>
        <Image source={{ uri: video.thumbnailUrl }} style={styles.listThumb} contentFit="cover" />
        <View style={styles.listPlayCircle}>
          <Ionicons name="play" size={10} color={colors.white} />
        </View>
        <View style={styles.listDur}>
          <Badge text={formatDuration(video.duration)} />
        </View>
      </View>
      <View style={styles.listInfo}>
        <Text style={styles.listTitle} numberOfLines={2}>{video.title}</Text>
        <Text style={styles.listChannel}>{video.uploaderName}</Text>
        <Text style={styles.listViews}>
          {formatViews(video.views)} {'\u00B7'} {formatTimeAgo(video.createdAt)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  featuredContainer: {
    marginHorizontal: 14,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.bgCard,
  },
  thumbContainer: {
    width: '100%',
    height: 180,
    position: 'relative',
  },
  featuredThumb: {
    width: '100%',
    height: '100%',
  },
  playCircle: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -23,
    marginLeft: -23,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,153,51,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 3,
  },
  liveBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
  },
  featuredInfo: {
    padding: 12,
  },
  featuredTitle: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 20,
    marginBottom: 6,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.saffron,
  },
  listContainer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  listThumbWrap: {
    width: 140,
    height: 80,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  listThumb: {
    width: '100%',
    height: '100%',
  },
  listPlayCircle: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -13,
    marginLeft: -13,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,153,51,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 2,
  },
  listDur: {
    position: 'absolute',
    bottom: 4,
    right: 4,
  },
  listInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  listTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 18,
    marginBottom: 4,
  },
  listChannel: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
    marginBottom: 2,
  },
  listViews: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.textMuted,
  },
  miniContainer: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 6,
  },
  miniThumbWrap: {
    width: 112,
    height: 65,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  miniThumb: {
    width: '100%',
    height: '100%',
  },
  miniDur: {
    position: 'absolute',
    bottom: 4,
    right: 4,
  },
  miniInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  miniTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.textPrimary,
    lineHeight: 16,
    marginBottom: 3,
  },
  miniChannel: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
    marginBottom: 2,
  },
  miniViews: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.textMuted,
  },
});
