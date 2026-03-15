import { Ionicons } from '@expo/vector-icons';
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
  const user = useAuthStore((s) => s.user);
  const getVideoById = useVideoStore((s) => s.getVideoById);
  const getCommentsByVideoId = useVideoStore((s) => s.getCommentsByVideoId);
  const toggleLike = useVideoStore((s) => s.toggleLike);
  const toggleDislike = useVideoStore((s) => s.toggleDislike);
  const toggleSave = useVideoStore((s) => s.toggleSave);
  const toggleSubscribe = useVideoStore((s) => s.toggleSubscribe);
  const addComment = useVideoStore((s) => s.addComment);
  const incrementViews = useVideoStore((s) => s.incrementViews);
  const addToHistory = useVideoStore((s) => s.addToHistory);
  const likedVideos = useVideoStore((s) => s.likedVideos);
  const dislikedVideos = useVideoStore((s) => s.dislikedVideos);
  const savedVideos = useVideoStore((s) => s.savedVideos);
  const subscribedChannels = useVideoStore((s) => s.subscribedChannels);
  const videos = useVideoStore((s) => s.videos);

  const video = getVideoById(id || '');
  const comments = getCommentsByVideoId(id || '');
  const isLiked = likedVideos.includes(id || '');
  const isDisliked = dislikedVideos.includes(id || '');
  const isSaved = savedVideos.includes(id || '');
  const isSubscribed = subscribedChannels.includes(video?.uploadedBy || '');

  const [commentText, setCommentText] = useState('');
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0.38);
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
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>Video not found</Text>
      </View>
    );
  }

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    addComment(id || '', commentText, user?.name || 'User');
    setCommentText('');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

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
      icon: isSaved ? 'bookmark' : 'bookmark-outline',
      label: isSaved ? 'Saved' : 'Save',
      color: isSaved ? colors.saffron : colors.textSecondary,
      action: () => { toggleSave(id || ''); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); },
    },
    {
      icon: 'flag-outline',
      label: 'Report',
      color: colors.textSecondary,
      action: () => Toast.show({ type: 'info', text1: 'Report submitted' }),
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
            <View style={styles.playerBg}>
              <View style={styles.playerControls}>
                <Pressable onPress={() => router.back()} style={styles.backButton}>
                  <Ionicons name="chevron-down" size={24} color={colors.white} />
                </Pressable>
                <View style={styles.controlsCenter}>
                  <Pressable style={styles.ctrlBtn}>
                    <Ionicons name="play-skip-back" size={22} color="rgba(255,255,255,0.85)" />
                  </Pressable>
                  <Pressable
                    style={styles.mainPlayBtn}
                    onPress={() => setIsPlaying(!isPlaying)}
                  >
                    <Ionicons
                      name={isPlaying ? 'pause' : 'play'}
                      size={22}
                      color={colors.white}
                      style={{ marginLeft: isPlaying ? 0 : 3 }}
                    />
                  </Pressable>
                  <Pressable style={styles.ctrlBtn}>
                    <Ionicons name="play-skip-forward" size={22} color="rgba(255,255,255,0.85)" />
                  </Pressable>
                </View>
                <View />
              </View>
              {video.isLive && (
                <View style={styles.liveBadgeWrap}>
                  <Badge text="LIVE" variant="live" />
                </View>
              )}
            </View>

            <View style={styles.progressArea}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress * 100}%` }]}>
                  <View style={styles.progressDot} />
                </View>
              </View>
              <View style={styles.progressTimes}>
                <Text style={styles.timeText}>{formatDuration(video.duration * progress)}</Text>
                <Text style={styles.timeText}>{formatDuration(video.duration)}</Text>
              </View>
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
          </Pressable>

          <View style={styles.actionsRow}>
            {actions.map((act) => (
              <Pressable key={act.label} style={styles.actionBtn} onPress={act.action}>
                <Ionicons name={act.icon as any} size={18} color={act.color} />
                <Text style={[styles.actionLabel, { color: act.color }]}>{act.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.commentsSection}>
            <Text style={styles.commentsHeader}>Comments ({comments.length})</Text>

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

            {comments.map((comment) => (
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
  errorText: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 100,
  },
  playerArea: {
    backgroundColor: colors.bgSecondary,
  },
  playerBg: {
    width: '100%',
    height: 210,
    backgroundColor: '#0a1528',
    position: 'relative',
    justifyContent: 'center',
  },
  playerControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  backButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlsCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
  },
  ctrlBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainPlayBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.saffron,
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
