import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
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
import { TricolorBar } from '@/components/layout/TricolorBar';
import { VideoCard } from '@/components/video/VideoCard';
import { useVideoStore } from '@/store/useVideoStore';

type Tab = 'watch-later' | 'playlists' | 'liked';

export default function WatchLaterScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<Tab>('watch-later');
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const watchLaterVideos = useVideoStore((s) => s.watchLaterVideos);
  const likedVideos = useVideoStore((s) => s.likedVideos);
  const savedVideos = useVideoStore((s) => s.savedVideos);
  const playlists = useVideoStore((s) => s.playlists);
  const createPlaylist = useVideoStore((s) => s.createPlaylist);
  const videos = useVideoStore((s) => s.videos);
  const shorts = useVideoStore((s) => s.shorts);
  const userVideos = useVideoStore((s) => s.userVideos);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const allVidsMap = new Map<string, any>();
  [...videos, ...shorts, ...userVideos].forEach(v => { if (!allVidsMap.has(v.id)) allVidsMap.set(v.id, v); });
  const allVids = Array.from(allVidsMap.values());
  const watchLaterList = watchLaterVideos.map(id => allVids.find(v => v.id === id)).filter(Boolean);
  const likedList = likedVideos.map(id => allVids.find(v => v.id === id)).filter(Boolean);

  const handleCreatePlaylist = () => {
    if (!newPlaylistName.trim()) return;
    createPlaylist(newPlaylistName.trim());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Toast.show({ type: 'success', text1: `Playlist "${newPlaylistName}" created!` });
    setNewPlaylistName('');
    setShowCreatePlaylist(false);
  };

  const tabs: { key: Tab; label: string; icon: string; count: number }[] = [
    { key: 'watch-later', label: 'Watch Later', icon: 'time-outline', count: watchLaterList.length },
    { key: 'playlists', label: 'Playlists', icon: 'list-outline', count: playlists.length },
    { key: 'liked', label: 'Liked', icon: 'heart-outline', count: likedList.length },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <TricolorBar />
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Collections</Text>
      </View>

      <View style={styles.tabRow}>
        {tabs.map((tab) => (
          <Pressable
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons
              name={tab.icon as any}
              size={15}
              color={activeTab === tab.key ? colors.saffron : colors.textMuted}
            />
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
            <View style={[styles.tabBadge, activeTab === tab.key && styles.tabBadgeActive]}>
              <Text style={[styles.tabBadgeText, activeTab === tab.key && styles.tabBadgeTextActive]}>
                {tab.count}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      {activeTab === 'playlists' ? (
        <FlatList
          data={playlists}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            showCreatePlaylist ? (
              <View style={styles.createWrap}>
                <TextInput
                  style={styles.createInput}
                  placeholder="Playlist name"
                  placeholderTextColor={colors.textMuted}
                  value={newPlaylistName}
                  onChangeText={setNewPlaylistName}
                  autoFocus
                />
                <View style={styles.createBtns}>
                  <Pressable style={styles.cancelBtn} onPress={() => setShowCreatePlaylist(false)}>
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </Pressable>
                  <Pressable style={styles.createConfirmBtn} onPress={handleCreatePlaylist}>
                    <Text style={styles.createConfirmText}>Create</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable style={styles.newPlaylistBtn} onPress={() => setShowCreatePlaylist(true)}>
                <View style={styles.newPlaylistIcon}>
                  <Ionicons name="add" size={22} color={colors.saffron} />
                </View>
                <Text style={styles.newPlaylistText}>Create new playlist</Text>
              </Pressable>
            )
          }
          renderItem={({ item }) => (
            <View style={styles.playlistItem}>
              <View style={styles.playlistIcon}>
                <Ionicons name="musical-notes-outline" size={20} color={colors.saffron} />
              </View>
              <View style={styles.playlistInfo}>
                <Text style={styles.playlistName}>{item.name}</Text>
                <Text style={styles.playlistCount}>{item.videoIds.length} videos</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </View>
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <FlatList
          data={activeTab === 'watch-later' ? watchLaterList : likedList}
          keyExtractor={(item) => item!.id}
          renderItem={({ item }) => item && <VideoCard video={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons
                name={activeTab === 'watch-later' ? 'time-outline' : 'heart-outline'}
                size={48}
                color={colors.textMuted}
              />
              <Text style={styles.emptyTitle}>
                {activeTab === 'watch-later' ? 'No videos saved for later' : 'No liked videos yet'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {activeTab === 'watch-later'
                  ? 'Tap the clock icon on any video to save it here'
                  : 'Videos you like will appear here'}
              </Text>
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
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabActive: {
    borderColor: colors.saffron,
    backgroundColor: 'rgba(255,153,51,0.1)',
  },
  tabText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.saffron,
  },
  tabBadge: {
    backgroundColor: colors.bgSecondary,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  tabBadgeActive: {
    backgroundColor: colors.saffron,
  },
  tabBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: colors.textMuted,
  },
  tabBadgeTextActive: {
    color: colors.white,
  },
  list: {
    paddingBottom: 40,
  },
  newPlaylistBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 14,
    marginVertical: 8,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  newPlaylistIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255,153,51,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  newPlaylistText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.saffron,
  },
  createWrap: {
    margin: 14,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.saffron,
    gap: 12,
  },
  createInput: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.bgSecondary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  createBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  cancelBtnText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.textMuted,
  },
  createConfirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.saffron,
  },
  createConfirmText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.white,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  playlistIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255,153,51,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playlistInfo: {
    flex: 1,
  },
  playlistName: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  playlistCount: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingTop: 80,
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
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
