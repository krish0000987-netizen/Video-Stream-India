import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { Avatar } from '@/components/ui/Avatar';
import { useAuthStore } from '@/store/useAuthStore';

export function Header() {
  const user = useAuthStore((s) => s.user);

  return (
    <View style={styles.container}>
      <View style={styles.logoWrap}>
        <View style={styles.logoIcon}>
          <Ionicons name="play" size={16} color={colors.saffron} />
        </View>
        <Text style={styles.logoText}>
          India<Text style={styles.logoAccent}>Video</Text>
        </Text>
      </View>
      <View style={styles.right}>
        <Pressable onPress={() => router.push('/live')} style={styles.iconBtn}>
          <Ionicons name="radio-outline" size={20} color={colors.live} />
        </Pressable>
        <Pressable onPress={() => router.push('/search')} style={styles.iconBtn}>
          <Ionicons name="search" size={20} color={colors.textSecondary} />
        </Pressable>
        <Pressable onPress={() => router.push('/notifications')} style={styles.iconBtn}>
          <Ionicons name="notifications-outline" size={20} color={colors.textSecondary} />
          <View style={styles.notifDot} />
        </Pressable>
        <Pressable onPress={() => router.push('/(main)/profile')}>
          <Avatar initials={user?.avatar || 'U'} size={28} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.bgPrimary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logoWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.navy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontFamily: fonts.extraBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  logoAccent: {
    color: colors.saffron,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconBtn: {
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.live,
    borderWidth: 1.5,
    borderColor: colors.bgPrimary,
  },
});
