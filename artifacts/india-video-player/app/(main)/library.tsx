import { Ionicons } from '@expo/vector-icons';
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

type Tab = 'history' | 'saved' | 'downloads';

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<Tab>('history');
  const watchHistory = useVideoStore((s) => s.watchHistory);
  const savedVideos = useVideoStore((s) => s.savedVideos);
  const videos = useVideoStore((s) => s.videos);
  const shorts = useVideoStore((s) => s.shorts);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const allVideos = [...videos, ...shorts];
  const historyVideos = watchHistory
    .map(id => allVideos.find(v => v.id === id))
    .filter(Boolean);
  const savedVideosList = savedVideos
    .map(id => allVideos.find(v => v.id === id))
    .filter(Boolean);

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: 'history', label: 'History', icon: 'time-outline' },
    { key: 'saved', label: 'Saved', icon: 'bookmark-outline' },
    { key: 'downloads', label: 'Downloads', icon: 'download-outline' },
  ];

  const currentList = activeTab === 'history' ? historyVideos : activeTab === 'saved' ? savedVideosList : [];

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <TricolorBar />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Library</Text>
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
              size={18}
              color={activeTab === tab.key ? colors.saffron : colors.textMuted}
            />
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {currentList.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons
            name={activeTab === 'history' ? 'time-outline' : activeTab === 'saved' ? 'bookmark-outline' : 'download-outline'}
            size={48}
            color={colors.textMuted}
          />
          <Text style={styles.emptyTitle}>
            {activeTab === 'history' ? 'No watch history yet' :
             activeTab === 'saved' ? 'No saved videos' : 'No downloads'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {activeTab === 'history' ? 'Videos you watch will appear here' :
             activeTab === 'saved' ? 'Save videos to watch later' : 'Download videos for offline viewing'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={currentList}
          keyExtractor={(item) => item!.id}
          renderItem={({ item }) => item && <VideoCard video={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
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
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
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
    fontSize: 12,
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.saffron,
  },
  list: {
    paddingBottom: 100,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 100,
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
