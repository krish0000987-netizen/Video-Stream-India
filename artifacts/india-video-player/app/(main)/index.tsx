import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { categories } from '@/constants/data';
import { Header } from '@/components/layout/Header';
import { TricolorBar } from '@/components/layout/TricolorBar';
import { CategoryPills } from '@/components/ui/CategoryPills';
import { VideoCard } from '@/components/video/VideoCard';
import { useVideoStore } from '@/store/useVideoStore';

const quickActions = [
  { label: 'Trending', icon: 'flame', color: colors.saffron, route: '/trending' },
  { label: 'Live', icon: 'radio', color: colors.live, route: '/live' },
  { label: 'Subscriptions', icon: 'people', color: colors.green, route: '/subscriptions' },
  { label: 'Playlists', icon: 'list', color: colors.navy2, route: '/watch-later' },
  { label: 'History', icon: 'time', color: colors.textMuted, route: '/history' },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const selectedCategory = useVideoStore((s) => s.selectedCategory);
  const setCategory = useVideoStore((s) => s.setCategory);
  const videos = useVideoStore((s) => s.videos);

  const filteredVideos = selectedCategory === 'All'
    ? videos
    : videos.filter(v => v.category === selectedCategory);
  const featured = filteredVideos[0];
  const trending = filteredVideos.slice(1);

  const loadData = useVideoStore((s) => s.loadData);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const renderHeader = () => (
    <>
      <View style={{ paddingTop: insets.top + webTopPad }}>
        <Header />
        <TricolorBar />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.quickRow}
      >
        {quickActions.map((action) => (
          <Pressable
            key={action.label}
            style={styles.quickAction}
            onPress={() => router.push(action.route as any)}
          >
            <View style={[styles.quickIcon, { backgroundColor: `${action.color}20` }]}>
              <Ionicons name={action.icon as any} size={18} color={action.color} />
            </View>
            <Text style={styles.quickLabel}>{action.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <CategoryPills
        categories={categories}
        selected={selectedCategory}
        onSelect={setCategory}
      />
      {featured && <VideoCard video={featured} variant="featured" />}
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleWrap}>
          <Ionicons name="flame" size={16} color={colors.saffron} />
          <Text style={styles.sectionTitle}>Trending Now</Text>
        </View>
        <Pressable onPress={() => router.push('/trending')}>
          <Text style={styles.seeAll}>See All</Text>
        </Pressable>
      </View>
    </>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={trending}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        renderItem={({ item }) => <VideoCard video={item} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.saffron}
            colors={[colors.saffron]}
          />
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        scrollEnabled={trending.length > 0 || !!featured}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  list: {
    paddingBottom: 100,
  },
  quickRow: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 4,
    gap: 10,
  },
  quickAction: {
    alignItems: 'center',
    gap: 6,
    width: 66,
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 10,
    color: colors.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 4,
    paddingBottom: 10,
  },
  sectionTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  seeAll: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.saffron,
  },
});
