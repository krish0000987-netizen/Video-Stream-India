import { Ionicons, Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { TricolorBar } from '@/components/layout/TricolorBar';
import { Avatar } from '@/components/ui/Avatar';
import { useAuthStore } from '@/store/useAuthStore';
import { useVideoStore } from '@/store/useVideoStore';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const watchHistory = useVideoStore((s) => s.watchHistory);
  const savedVideos = useVideoStore((s) => s.savedVideos);
  const subscribedChannels = useVideoStore((s) => s.subscribedChannels);
  const userVideos = useVideoStore((s) => s.userVideos);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logout();
    router.replace('/(auth)/login');
  };

  const stats = [
    { label: 'Watched', value: watchHistory.length.toString(), icon: 'eye-outline' },
    { label: 'Subscriptions', value: subscribedChannels.length.toString(), icon: 'people-outline' },
    { label: 'Saved', value: savedVideos.length.toString(), icon: 'bookmark-outline' },
  ];

  const menuItems = [
    { label: 'Your Channel', icon: 'videocam-outline', action: () => router.push({ pathname: '/channel/[id]', params: { id: 'currentUser' } }), badge: userVideos.length > 0 ? `${userVideos.length}` : undefined },
    { label: 'Your Studio', icon: 'analytics-outline', action: () => router.push('/your-videos') },
    { label: 'Watch History', icon: 'time-outline', action: () => router.push('/history') },
    { label: 'Subscriptions', icon: 'people-outline', action: () => router.push('/subscriptions') },
    { label: 'Watch Later', icon: 'bookmark-outline', action: () => router.push('/watch-later') },
    { label: 'Trending', icon: 'flame-outline', action: () => router.push('/trending') },
    { label: 'Live', icon: 'radio-outline', action: () => router.push('/live') },
  ];

  const settingsItems = [
    { label: 'Edit Profile', icon: 'person-outline', action: () => router.push('/edit-profile') },
    { label: 'Notifications', icon: 'notifications-outline', action: () => router.push('/notifications') },
    { label: 'Settings', icon: 'settings-outline', action: () => router.push('/settings') },
    { label: 'Report a Problem', icon: 'flag-outline', action: () => router.push('/report') },
    { label: 'Help & Feedback', icon: 'help-circle-outline' },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <TricolorBar />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.profileSection}>
          <Avatar initials={user?.avatar || 'U'} size={72} gradient="saffron" />
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
          <Text style={styles.userEmail}>{user?.email || ''}</Text>
          <Text style={styles.userBio}>{user?.bio || ''}</Text>

          <Pressable
            style={styles.editBtn}
            onPress={() => router.push('/edit-profile')}
          >
            <Feather name="edit-2" size={14} color={colors.saffron} />
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          {stats.map((stat) => (
            <View key={stat.label} style={styles.statItem}>
              <Ionicons name={stat.icon as any} size={20} color={colors.saffron} />
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.menuSectionTitle}>Content</Text>
          {menuItems.map((item) => (
            <Pressable
              key={item.label}
              style={styles.menuItem}
              onPress={item.action}
            >
              <Ionicons name={item.icon as any} size={20} color={colors.textSecondary} />
              <Text style={styles.menuLabel}>{item.label}</Text>
              {item.badge && (
                <View style={styles.menuBadge}>
                  <Text style={styles.menuBadgeText}>{item.badge}</Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.menuSectionTitle}>Account</Text>
          {settingsItems.map((item) => (
            <Pressable
              key={item.label}
              style={styles.menuItem}
              onPress={item.action}
            >
              <Ionicons name={item.icon as any} size={20} color={colors.textSecondary} />
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>

        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={colors.live} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </Pressable>

        <Text style={styles.version}>v1.0.0 · Made with love in India</Text>
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  scroll: {
    paddingBottom: 40,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  userName: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.textPrimary,
    marginTop: 12,
  },
  userEmail: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  userBio: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 20,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.saffron,
  },
  editBtnText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.saffron,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  statLabel: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
  },
  menuSection: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  menuSectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.saffron,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuLabel: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  menuBadge: {
    backgroundColor: colors.saffron,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginRight: 4,
  },
  menuBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: colors.white,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(229,57,53,0.3)',
    backgroundColor: 'rgba(229,57,53,0.08)',
  },
  logoutText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.live,
  },
  version: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 20,
  },
});
