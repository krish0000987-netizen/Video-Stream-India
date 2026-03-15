import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Platform,
  RefreshControl,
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

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const selectedCategory = useVideoStore((s) => s.selectedCategory);
  const setCategory = useVideoStore((s) => s.setCategory);
  const getFilteredVideos = useVideoStore((s) => s.getFilteredVideos);

  const filteredVideos = getFilteredVideos();
  const featured = filteredVideos[0];
  const trending = filteredVideos.slice(1);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const renderHeader = () => (
    <>
      <View style={{ paddingTop: insets.top + webTopPad }}>
        <Header />
        <TricolorBar />
      </View>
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
        <Text style={styles.seeAll}>See All</Text>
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
        scrollEnabled={trending.length > 0}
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
