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

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const watchHistory = useVideoStore((s) => s.watchHistory);
  const clearHistory = useVideoStore((s) => s.clearHistory);
  const videos = useVideoStore((s) => s.videos);
  const shorts = useVideoStore((s) => s.shorts);
  const userVideos = useVideoStore((s) => s.userVideos);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const allVidsMap = new Map<string, any>();
  [...videos, ...shorts, ...userVideos].forEach(v => { if (!allVidsMap.has(v.id)) allVidsMap.set(v.id, v); });
  const allVids = Array.from(allVidsMap.values());
  let historyVideos = watchHistory
    .map(id => allVids.find(v => v.id === id))
    .filter(Boolean);

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    historyVideos = historyVideos.filter(v =>
      v && (v.title.toLowerCase().includes(q) || v.uploaderName.toLowerCase().includes(q))
    );
  }

  const handleClearHistory = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    clearHistory();
    Toast.show({ type: 'success', text1: 'Watch history cleared' });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <TricolorBar />
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Watch History</Text>
        {watchHistory.length > 0 && (
          <Pressable onPress={handleClearHistory} style={styles.clearBtn}>
            <Ionicons name="trash-outline" size={16} color={colors.live} />
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        )}
      </View>

      {watchHistory.length > 0 && (
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search watch history..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color={colors.textMuted} />
            </Pressable>
          )}
        </View>
      )}

      <FlatList
        data={historyVideos}
        keyExtractor={(item, index) => item!.id + index}
        renderItem={({ item }) => item && <VideoCard video={item} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          watchHistory.length > 0 ? (
            <View style={styles.countRow}>
              <Text style={styles.countText}>{historyVideos.length} videos in history</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={56} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>
              {searchQuery ? 'No matching videos' : 'No watch history'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery ? 'Try a different search term' : 'Videos you watch will show up here'}
            </Text>
            {!searchQuery && (
              <Pressable style={styles.browseBtn} onPress={() => router.push('/(main)')}>
                <Text style={styles.browseBtnText}>Browse Videos</Text>
              </Pressable>
            )}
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
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(229,57,53,0.3)',
  },
  clearText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.live,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 14,
    marginVertical: 10,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textPrimary,
  },
  countRow: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  countText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
  list: {
    paddingBottom: 40,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingTop: 100,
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
