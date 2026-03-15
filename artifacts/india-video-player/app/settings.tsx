import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Toast from 'react-native-toast-message';
import { colors } from '@/constants/colors';
import { fonts } from '@/constants/typography';
import { TricolorBar } from '@/components/layout/TricolorBar';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [autoplay, setAutoplay] = useState(true);
  const [hd, setHd] = useState(false);
  const [notifPush, setNotifPush] = useState(true);
  const [notifEmail, setNotifEmail] = useState(false);
  const [restrictedMode, setRestrictedMode] = useState(false);
  const [dataWifi, setDataWifi] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [miniPlayer, setMiniPlayer] = useState(true);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const toggleWithHaptic = (setter: (v: boolean) => void, value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setter(!value);
  };

  const sections = [
    {
      title: 'Video Playback',
      items: [
        { label: 'Autoplay next video', value: autoplay, setter: setAutoplay, icon: 'play-forward-outline' },
        { label: 'Play HD on mobile', value: hd, setter: setHd, icon: 'film-outline' },
        { label: 'Mini Player', value: miniPlayer, setter: setMiniPlayer, icon: 'resize-outline' },
      ],
    },
    {
      title: 'Notifications',
      items: [
        { label: 'Push Notifications', value: notifPush, setter: setNotifPush, icon: 'notifications-outline' },
        { label: 'Email Notifications', value: notifEmail, setter: setNotifEmail, icon: 'mail-outline' },
      ],
    },
    {
      title: 'Privacy & Data',
      items: [
        { label: 'Restricted Mode', value: restrictedMode, setter: setRestrictedMode, icon: 'shield-outline' },
        { label: 'Wi-Fi only streaming', value: dataWifi, setter: setDataWifi, icon: 'wifi-outline' },
      ],
    },
    {
      title: 'Appearance',
      items: [
        { label: 'Dark Mode', value: darkMode, setter: setDarkMode, icon: 'moon-outline' },
      ],
    },
  ];

  const actionItems = [
    { label: 'Clear watch history', icon: 'time-outline', color: colors.textSecondary, action: () => Toast.show({ type: 'success', text1: 'Watch history cleared' }) },
    { label: 'Clear search history', icon: 'search-outline', color: colors.textSecondary, action: () => Toast.show({ type: 'success', text1: 'Search history cleared' }) },
    { label: 'Manage downloads', icon: 'download-outline', color: colors.textSecondary },
    { label: 'Report a problem', icon: 'bug-outline', color: colors.textSecondary, action: () => router.push('/report') },
    { label: 'Terms of Service', icon: 'document-text-outline', color: colors.textSecondary },
    { label: 'Privacy Policy', icon: 'lock-closed-outline', color: colors.textSecondary },
    { label: 'About', icon: 'information-circle-outline', color: colors.textSecondary },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <TricolorBar />
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.items.map((item) => (
              <View key={item.label} style={styles.settingRow}>
                <Ionicons name={item.icon as any} size={20} color={colors.textSecondary} />
                <Text style={styles.settingLabel}>{item.label}</Text>
                <Switch
                  value={item.value}
                  onValueChange={() => toggleWithHaptic(item.setter, item.value)}
                  trackColor={{ false: colors.bgCard, true: colors.saffron }}
                  thumbColor={colors.white}
                />
              </View>
            ))}
          </View>
        ))}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>General</Text>
          {actionItems.map((item) => (
            <Pressable key={item.label} style={styles.actionRow} onPress={item.action}>
              <Ionicons name={item.icon as any} size={20} color={item.color} />
              <Text style={styles.actionLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>

        <View style={styles.versionSection}>
          <Text style={styles.versionText}>India Video Player v1.0.0</Text>
          <Text style={styles.versionSubtext}>Made with love in India</Text>
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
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
  scroll: {
    paddingBottom: 40,
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.saffron,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingLabel: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  actionLabel: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  versionSection: {
    alignItems: 'center',
    paddingTop: 30,
    gap: 4,
  },
  versionText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.textMuted,
  },
  versionSubtext: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.textMuted,
  },
});
