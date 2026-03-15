import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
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
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { TricolorBar } from '@/components/layout/TricolorBar';
import { VideoCard } from '@/components/video/VideoCard';
import { useVideoStore } from '@/store/useVideoStore';

type TrendingTab = 'all' | 'music' | 'gaming' | 'news' | 'sports';

const trendingTabs: { key: TrendingTab; label: string; icon: string }[] = [
  { key: 'all', label: 'Now', icon: 'flame' },
  { key: 'music', label: 'Music', icon: 'musical-notes' },
  { key: 'gaming', label: 'Gaming', icon: 'game-controller' },
  { key: 'news', label: 'News', icon: 'newspaper' },
  { key: 'sports', label: 'Sports', icon: 'football' },
];

const categoryMap: Record<TrendingTab, string | null> = {
  all: null,
  music: 'Music',
  gaming: 'Tech',
  news: 'News',
  sports: 'Cricket',
};

export default function TrendingScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TrendingTab>('all');
  const getTrendingVideos = useVideoStore((s) => s.getTrendingVideos);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const allTrending = getTrendingVideos();
  const filteredTrending = activeTab === 'all'
    ? allTrending
    : allTrending.filter(v => v.category === categoryMap[activeTab]);

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <TricolorBar />
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Ionicons name="flame" size={22} color={colors.saffron} />
        <Text style={styles.headerTitle}>Trending</Text>
      </View>

      <View style={styles.tabRow}>
        {trendingTabs.map((tab) => (
          <Pressable
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons
              name={tab.icon as any}
              size={16}
              color={activeTab === tab.key ? colors.white : colors.textMuted}
            />
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredTrending}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <View style={styles.rankWrap}>
            <Text style={[styles.rank, index < 3 && styles.rankTop]}>{index + 1}</Text>
            <View style={styles.cardWrap}>
              <VideoCard video={item} />
            </View>
          </View>
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="flame-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No trending videos</Text>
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
    gap: 8,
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
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabActive: {
    borderColor: colors.saffron,
    backgroundColor: colors.saffron,
  },
  tabText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.white,
  },
  list: {
    paddingBottom: 40,
  },
  rankWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rank: {
    width: 30,
    textAlign: 'center',
    fontFamily: fonts.extraBold,
    fontSize: 18,
    color: colors.textMuted,
  },
  rankTop: {
    color: colors.saffron,
  },
  cardWrap: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 100,
    gap: 12,
  },
  emptyTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.textPrimary,
  },
});
