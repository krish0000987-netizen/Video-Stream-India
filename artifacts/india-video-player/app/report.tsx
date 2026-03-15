import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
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

const reportReasons = [
  { id: 'spam', label: 'Spam or misleading', icon: 'warning-outline' },
  { id: 'sexual', label: 'Sexual content', icon: 'eye-off-outline' },
  { id: 'hateful', label: 'Hateful or abusive content', icon: 'hand-left-outline' },
  { id: 'harmful', label: 'Harmful or dangerous acts', icon: 'alert-circle-outline' },
  { id: 'harassment', label: 'Harassment or bullying', icon: 'chatbubble-ellipses-outline' },
  { id: 'child', label: 'Child safety', icon: 'shield-outline' },
  { id: 'legal', label: 'Legal issue', icon: 'document-outline' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal-outline' },
];

export default function ReportScreen() {
  const insets = useSafeAreaInsets();
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const handleSubmit = () => {
    if (!selectedReason) {
      Toast.show({ type: 'error', text1: 'Please select a reason' });
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
        <View style={styles.successScreen}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={64} color={colors.green} />
          </View>
          <Text style={styles.successTitle}>Report Submitted</Text>
          <Text style={styles.successSubtitle}>
            Thank you for reporting. We'll review this content and take appropriate action within 24 hours.
          </Text>
          <Pressable style={styles.doneBtn} onPress={() => router.back()}>
            <Text style={styles.doneBtnText}>Done</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Report</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.question}>Why are you reporting this?</Text>
        <Text style={styles.hint}>Your report is anonymous. We won't notify the creator.</Text>

        <View style={styles.reasonList}>
          {reportReasons.map((reason) => (
            <Pressable
              key={reason.id}
              style={[styles.reasonItem, selectedReason === reason.id && styles.reasonItemActive]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedReason(reason.id);
              }}
            >
              <Ionicons
                name={reason.icon as any}
                size={20}
                color={selectedReason === reason.id ? colors.saffron : colors.textMuted}
              />
              <Text style={[styles.reasonText, selectedReason === reason.id && styles.reasonTextActive]}>
                {reason.label}
              </Text>
              {selectedReason === reason.id && (
                <Ionicons name="checkmark-circle" size={20} color={colors.saffron} />
              )}
            </Pressable>
          ))}
        </View>

        <View style={styles.additionalSection}>
          <Text style={styles.additionalLabel}>Additional details (optional)</Text>
          <TextInput
            style={styles.additionalInput}
            placeholder="Provide more context about your report..."
            placeholderTextColor={colors.textMuted}
            value={additionalInfo}
            onChangeText={setAdditionalInfo}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <Pressable
          style={[styles.submitBtn, !selectedReason && { opacity: 0.5 }]}
          onPress={handleSubmit}
          disabled={!selectedReason}
        >
          <Text style={styles.submitBtnText}>Submit Report</Text>
        </Pressable>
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
    justifyContent: 'space-between',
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
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  question: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 20,
  },
  reasonList: {
    gap: 8,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reasonItemActive: {
    borderColor: colors.saffron,
    backgroundColor: 'rgba(255,153,51,0.08)',
  },
  reasonText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textSecondary,
  },
  reasonTextActive: {
    color: colors.textPrimary,
  },
  additionalSection: {
    marginTop: 20,
  },
  additionalLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  additionalInput: {
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textPrimary,
    height: 100,
  },
  submitBtn: {
    backgroundColor: colors.live,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  submitBtnText: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.white,
  },
  successScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  successIcon: {
    marginBottom: 8,
  },
  successTitle: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.textPrimary,
  },
  successSubtitle: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  doneBtn: {
    backgroundColor: colors.saffron,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 20,
    marginTop: 16,
  },
  doneBtnText: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.white,
  },
});
