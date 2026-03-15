import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useCallback, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewToken,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { type VideoData } from '@/constants/data';
import { Avatar } from '@/components/ui/Avatar';
import { useVideoStore } from '@/store/useVideoStore';
import { formatViews } from '@/utils/formatViews';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

function ShortItem({ item, isActive }: { item: VideoData; isActive: boolean }) {
  const [liked, setLiked] = useState(false);
  const toggleSubscribe = useVideoStore((s) => s.toggleSubscribe);
  const subscribedChannels = useVideoStore((s) => s.subscribedChannels);
  const isSubscribed = subscribedChannels.includes(item.uploadedBy);

  const gradients = [
    ['#0a1528', '#1a2a00'],
    ['#1a0020', '#3a0050'],
    ['#001020', '#003050'],
    ['#1a1000', '#3a2000'],
    ['#001a10', '#004020'],
  ];
  const bgColors = gradients[Math.abs(item.id.charCodeAt(0)) % gradients.length];

  return (
    <View style={[styles.shortItem, { backgroundColor: bgColors[0] }]}>
      <View style={styles.shortOverlay} />

      <View style={styles.shortActions}>
        <Pressable
          style={styles.actionBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setLiked(!liked);
          }}
        >
          <Ionicons
            name={liked ? 'heart' : 'heart-outline'}
            size={28}
            color={liked ? colors.live : colors.white}
          />
          <Text style={styles.actionText}>
            {formatViews(item.likes + (liked ? 1 : 0)).replace(' views', '')}
          </Text>
        </Pressable>

        <Pressable style={styles.actionBtn}>
          <Ionicons name="chatbubble-outline" size={26} color={colors.white} />
          <Text style={styles.actionText}>{item.comments}</Text>
        </Pressable>

        <Pressable style={styles.actionBtn}>
          <Ionicons name="share-social-outline" size={26} color={colors.white} />
          <Text style={styles.actionText}>Share</Text>
        </Pressable>

        <Pressable style={styles.actionBtn}>
          <Ionicons name="ellipsis-vertical" size={22} color={colors.white} />
        </Pressable>
      </View>

      <View style={styles.shortBottom}>
        <View style={styles.shortChannel}>
          <Avatar initials={item.uploaderAvatar} size={32} gradient="green" />
          <Text style={styles.shortChannelName}>{item.uploaderName}</Text>
          <Pressable
            style={[styles.followBtn, isSubscribed && styles.followBtnActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              toggleSubscribe(item.uploadedBy);
            }}
          >
            <Text style={styles.followBtnText}>
              {isSubscribed ? 'Following' : 'Follow'}
            </Text>
          </Pressable>
        </View>
        <Text style={styles.shortTitle} numberOfLines={2}>{item.title}</Text>
        <View style={styles.tagRow}>
          {item.tags.slice(0, 3).map((tag) => (
            <Text key={tag} style={styles.tag}>#{tag}</Text>
          ))}
        </View>
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: '55%' }]} />
      </View>
    </View>
  );
}

export default function ShortsScreen() {
  const insets = useSafeAreaInsets();
  const shorts = useVideoStore((s) => s.shorts);
  const [activeIndex, setActiveIndex] = useState(0);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const itemHeight = SCREEN_HEIGHT - (Platform.OS === 'web' ? 84 + 34 + webTopPad : 80 + insets.bottom);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setActiveIndex(viewableItems[0].index);
      }
    },
    [],
  );

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shorts</Text>
        <Ionicons name="search" size={22} color={colors.white} />
      </View>
      <FlatList
        data={shorts}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <View style={{ height: itemHeight }}>
            <ShortItem item={item} isActive={index === activeIndex} />
          </View>
        )}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={itemHeight}
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        getItemLayout={(_, index) => ({
          length: itemHeight,
          offset: itemHeight * index,
          index,
        })}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  headerTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.white,
  },
  shortItem: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  shortOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    backgroundImage: undefined,
  },
  shortActions: {
    position: 'absolute',
    right: 14,
    bottom: 120,
    alignItems: 'center',
    gap: 20,
  },
  actionBtn: {
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontFamily: fonts.semiBold,
    fontSize: 10,
    color: colors.white,
  },
  shortBottom: {
    position: 'absolute',
    bottom: 16,
    left: 14,
    right: 70,
  },
  shortChannel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  shortChannelName: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.white,
    flex: 1,
  },
  followBtn: {
    backgroundColor: colors.saffron,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  followBtnActive: {
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  followBtnText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    color: colors.white,
  },
  shortTitle: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: '#DDD',
    lineHeight: 18,
    marginBottom: 6,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  tag: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.saffron,
  },
  progressBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#333',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.saffron,
  },
});
