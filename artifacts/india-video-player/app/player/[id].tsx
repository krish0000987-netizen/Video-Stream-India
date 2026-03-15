import { Ionicons } from '@expo/vector-icons';
import { Video, ResizeMode } from 'expo-av';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Toast from 'react-native-toast-message';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { VideoCard } from '@/components/video/VideoCard';
import { useAuthStore } from '@/store/useAuthStore';
import { useVideoStore } from '@/store/useVideoStore';
import { formatDuration, formatTimeAgo } from '@/utils/formatTime';
import { formatViews, formatSubscribers } from '@/utils/formatViews';

export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const videoRef = useRef<Video>(null);
  const user = useAuthStore((s) => s.user);
  const videos = useVideoStore((s) => s.videos);
  const shorts = useVideoStore((s) => s.shorts);
  const userVideos = useVideoStore((s) => s.userVideos);
  const comments = useVideoStore((s) => s.comments);
  const toggleLike = useVideoStore((s) => s.toggleLike);
  const toggleDislike = useVideoStore((s) => s.toggleDislike);
  const toggleSave = useVideoStore((s) => s.toggleSave);
  const toggleWatchLater = useVideoStore((s) => s.toggleWatchLater);
  const toggleSubscribe = useVideoStore((s) => s.toggleSubscribe);
  const addComment = useVideoStore((s) => s.addComment);
  const incrementViews = useVideoStore((s) => s.incrementViews);
  const addToHistory = useVideoStore((s) => s.addToHistory);
  const likedVideos = useVideoStore((s) => s.likedVideos);
  const dislikedVideos = useVideoStore((s) => s.dislikedVideos);
  const savedVideos = useVideoStore((s) => s.savedVideos);
  const watchLaterVideos = useVideoStore((s) => s.watchLaterVideos);
  const subscribedChannels = useVideoStore((s) => s.subscribedChannels);

  const allVideos = [...videos, ...shorts, ...userVideos];
  const uniqueMap = new Map<string, typeof allVideos[0]>();
  allVideos.forEach(v => { if (!uniqueMap.has(v.id)) uniqueMap.set(v.id, v); });
  const video = uniqueMap.get(id || '');
  const videoComments = comments.filter(c => c.videoId === id);

  const isLiked = likedVideos.includes(id || '');
  const isDisliked = dislikedVideos.includes(id || '');
  const isSaved = savedVideos.includes(id || '');
  const isWatchLater = watchLaterVideos.includes(id || '');
  const isSubscribed = subscribedChannels.includes(video?.uploadedBy || '');

  const [commentText, setCommentText] = useState('');
  const [isPlaying, setIsPlaying] = useState(true);
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  useEffect(() => {
    if (id) {
      incrementViews(id);
      addToHistory(id);
    }
  }, [id]);

  const upNextVideos = videos.filter(v => v.id !== id).slice(0, 4);

  if (!video) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
        <Pressable onPress={() => router.back()} style={styles.errorBack}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <View style={styles.errorWrap}>
          <Ionicons name="videocam-off-outline" size={56} color={colors.textMuted} />
          <Text style={styles.errorText}>Video not found</Text>
          <Pressable style={styles.errorBtn} onPress={() => router.back()}>
            <Text style={styles.errorBtnText}>Go Back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const handlePlayPause = async () => {
    if (videoRef.current) {
      if (isPlaying) {
        await videoRef.current.pauseAsync();
      } else {
        await videoRef.current.playAsync();
      }
    }
    setIsPlaying(!isPlaying);
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    addComment(id || '', commentText, user?.name || 'User');
    setCommentText('');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const progress = durationMs > 0 ? positionMs / durationMs : 0;

  const actions = [
    {
      icon: isLiked ? 'thumbs-up' : 'thumbs-up-outline',
      label: formatViews(video.likes).replace(' views', ''),
      color: isLiked ? colors.saffron : colors.textSecondary,
      action: () => { toggleLike(id || ''); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); },
    },
    {
      icon: isDisliked ? 'thumbs-down' : 'thumbs-down-outline',
      label: 'Dislike',
      color: isDisliked ? colors.live : colors.textSecondary,
      action: () => { toggleDislike(id || ''); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); },
    },
    {
      icon: 'share-social-outline',
      label: 'Share',
      color: colors.textSecondary,
      action: () => Toast.show({ type: 'info', text1: 'Share link copied!' }),
    },
    {
      icon: isWatchLater ? 'time' : 'time-outline',
      label: isWatchLater ? 'Saved' : 'Later',
      color: isWatchLater ? colors.saffron : colors.textSecondary,
      action: () => { toggleWatchLater(id || ''); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); },
    },
    {
      icon: 'flag-outline',
      label: 'Report',
      color: colors.textSecondary,
      action: () => router.push('/report'),
    },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.playerArea}>
            {!videoError ? (
              <Video
                ref={videoRef}
                source={{ uri: video.videoUrl }}
                style={styles.videoPlayer}
                resizeMode={ResizeMode.CONTAIN}
                shouldPlay={isPlaying}
                isLooping
                useNativeControls={false}
                onPlaybackStatusUpdate={(status) => {
                  if (status.isLoaded) {
                    setPositionMs(status.positionMillis || 0);
                    setDurationMs(status.durationMillis || video.duration * 1000);
                    setIsPlaying(status.isPlaying);
                  }
                }}
                onError={() => setVideoError(true)}
              />
            ) : (
              <View style={styles.videoFallback}>
                <Ionicons name="alert-circle-outline" size={40} color={colors.textMuted} />
                <Text style={styles.videoFallbackText}>Video unavailable</Text>
              </View>
            )}

            <View style={styles.playerOverlay} pointerEvents="box-none">
              <Pressable onPress={() => router.back()} style={styles.backButton}>
                <Ionicons name="chevron-down" size={24} color={colors.white} />
              </Pressable>

              <Pressable style={styles.centerPlayArea} onPress={handlePlayPause}>
                {!isPlaying && (
                  <View style={styles.mainPlayBtn}>
                    <Ionicons name="play" size={26} color={colors.white} style={{ marginLeft: 3 }} />
                  </View>
                )}
              </Pressable>

              {video.isLive && (
                <View style={styles.liveBadgeWrap}>
                  <Badge text="LIVE" variant="live" />
                </View>
              )}
            </View>
          </View>

          <View style={styles.progressArea}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress * 100}%` }]}>
                <View style={styles.progressDot} />
              </View>
            </View>
            <View style={styles.progressTimes}>
              <Text style={styles.timeText}>{formatDuration(positionMs / 1000)}</Text>
              <Text style={styles.timeText}>{formatDuration(durationMs / 1000 || video.duration)}</Text>
            </View>
          </View>

          <View style={styles.titleArea}>
            <Text style={styles.videoTitle}>{video.title}</Text>
            <Text style={styles.videoMeta}>
              {formatViews(video.views)} {'\u00B7'} {formatTimeAgo(video.createdAt)}
            </Text>
          </View>

          <Pressable
            style={styles.channelRow}
            onPress={() => router.push({ pathname: '/channel/[id]', params: { id: video.uploadedBy } })}
          >
            <Avatar initials={video.uploaderAvatar} size={36} />
            <View style={styles.channelInfo}>
              <Text style={styles.channelName}>{video.uploaderName}</Text>
              <Text style={styles.channelSubs}>{formatSubscribers(video.subscribers)} subscribers</Text>
            </View>
            {video.uploadedBy !== 'currentUser' && (
              <Pressable
                style={[styles.subBtn, isSubscribed && styles.subBtnActive]}
                onPress={() => {
                  toggleSubscribe(video.uploadedBy);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }}
              >
                <Text style={[styles.subBtnText, isSubscribed && styles.subBtnTextActive]}>
                  {isSubscribed ? 'Subscribed' : 'Subscribe'}
                </Text>
              </Pressable>
            )}
          </Pressable>

          <View style={styles.actionsRow}>
            {actions.map((act) => (
              <Pressable key={act.label} style={styles.actionBtn} onPress={act.action}>
                <Ionicons name={act.icon as any} size={18} color={act.color} />
                <Text style={[styles.actionLabel, { color: act.color }]}>{act.label}</Text>
              </Pressable>
            ))}
          </View>

          {video.description ? (
            <View style={styles.descriptionArea}>
              <Text style={styles.descriptionText}>{video.description}</Text>
              {video.tags && video.tags.length > 0 && (
                <View style={styles.tagsRow}>
                  {video.tags.map((tag) => (
                    <Text key={tag} style={styles.tag}>#{tag}</Text>
                  ))}
                </View>
              )}
            </View>
          ) : null}

          <View style={styles.commentsSection}>
            <Text style={styles.commentsHeader}>Comments ({videoComments.length})</Text>

            <View style={styles.commentInput}>
              <Avatar initials={user?.avatar || 'U'} size={28} />
              <TextInput
                style={styles.commentField}
                placeholder="Add a comment..."
                placeholderTextColor={colors.textMuted}
                value={commentText}
                onChangeText={setCommentText}
              />
              <Pressable
                onPress={handleAddComment}
                disabled={!commentText.trim()}
                style={{ opacity: commentText.trim() ? 1 : 0.4 }}
              >
                <Ionicons name="send" size={20} color={colors.saffron} />
              </Pressable>
            </View>

            {videoComments.map((comment) => (
              <View key={comment.id} style={styles.commentItem}>
                <Avatar
                  initials={comment.userAvatar}
                  size={28}
                  gradient={comment.userId === 'currentUser' ? 'saffron' : 'navy'}
                />
                <View style={styles.commentBody}>
                  <View style={styles.commentHeader}>
                    <Text style={styles.commentName}>{comment.userName}</Text>
                    <Text style={styles.commentTime}>{formatTimeAgo(comment.createdAt)}</Text>
                  </View>
                  <Text style={styles.commentText}>{comment.text}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.upNextSection}>
            <Text style={styles.upNextTitle}>Up Next</Text>
            {upNextVideos.map((v) => (
              <VideoCard key={v.id} video={v} variant="mini" />
            ))}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  flex: { flex: 1 },
  errorBack: {
    padding: 16,
  },
  errorWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 100,
  },
  errorText: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.textMuted,
    textAlign: 'center',
  },
  errorBtn: {
    backgroundColor: colors.saffron,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 8,
  },
  errorBtnText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.white,
  },
  playerArea: {
    backgroundColor: '#000',
    position: 'relative',
  },
  videoPlayer: {
    width: '100%',
    height: 220,
    backgroundColor: '#000',
  },
  videoFallback: {
    width: '100%',
    height: 220,
    backgroundColor: '#0a1528',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  videoFallbackText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
  },
  playerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 8,
  },
  centerPlayArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainPlayBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,153,51,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  liveBadgeWrap: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  progressArea: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: colors.bgSecondary,
  },
  progressBar: {
    height: 3,
    backgroundColor: colors.border,
    borderRadius: 2,
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.saffron,
    borderRadius: 2,
    position: 'relative',
  },
  progressDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: colors.saffron,
    position: 'absolute',
    right: -5,
    top: -4,
    borderWidth: 2,
    borderColor: colors.bgPrimary,
  },
  progressTimes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.textMuted,
  },
  titleArea: {
    padding: 14,
  },
  videoTitle: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 22,
    marginBottom: 4,
  },
  videoMeta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingBottom: 12,
    gap: 10,
  },
  channelInfo: {
    flex: 1,
  },
  channelName: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  channelSubs: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
  },
  subBtn: {
    backgroundColor: colors.saffron,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
  },
  subBtnActive: {
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  subBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.white,
  },
  subBtnTextActive: {
    color: colors.textSecondary,
  },
  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  actionLabel: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.textMuted,
  },
  descriptionArea: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  descriptionText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  tag: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.saffron,
  },
  commentsSection: {
    padding: 14,
  },
  commentsHeader: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  commentInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: 12,
  },
  commentField: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textPrimary,
    paddingVertical: 6,
  },
  commentItem: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  commentBody: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  commentName: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.textSecondary,
  },
  commentTime: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.textMuted,
  },
  commentText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 17,
  },
  upNextSection: {
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  upNextTitle: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 10,
  },
});
