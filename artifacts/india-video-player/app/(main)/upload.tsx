import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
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
import { categories } from '@/constants/data';
import { TricolorBar } from '@/components/layout/TricolorBar';

type Step = 1 | 2 | 3;

export default function UploadScreen() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>(1);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [tags, setTags] = useState('');
  const [isShort, setIsShort] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const pickVideo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      quality: 1,
    });
    if (!result.canceled) {
      setSelectedFile(result.assets[0].uri);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setStep(2);
    }
  };

  const handlePublish = () => {
    if (!title.trim()) {
      Toast.show({ type: 'error', text1: 'Please add a title' });
      return;
    }
    setIsUploading(true);
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setIsUploading(false);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Toast.show({ type: 'success', text1: 'Video published successfully!' });
        setStep(1);
        setSelectedFile(null);
        setTitle('');
        setDescription('');
        setSelectedCategory('');
        setTags('');
      }
      setUploadProgress(Math.min(progress, 100));
    }, 300);
  };

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <View style={styles.uploadArea}>
        <View style={styles.uploadIconWrap}>
          <Ionicons name="cloud-upload-outline" size={48} color={colors.saffron} />
        </View>
        <Text style={styles.uploadTitle}>Upload Your Video</Text>
        <Text style={styles.uploadSubtitle}>Select a video from your gallery</Text>

        <View style={styles.uploadOptions}>
          <Pressable style={styles.uploadOption} onPress={pickVideo}>
            <Ionicons name="images-outline" size={24} color={colors.saffron} />
            <Text style={styles.uploadOptionText}>Gallery</Text>
          </Pressable>
          <Pressable style={styles.uploadOption} onPress={pickVideo}>
            <Ionicons name="camera-outline" size={24} color={colors.green} />
            <Text style={styles.uploadOptionText}>Camera</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.typeRow}>
        <Pressable
          style={[styles.typeBtn, !isShort && styles.typeBtnActive]}
          onPress={() => setIsShort(false)}
        >
          <Ionicons name="play-circle-outline" size={20} color={!isShort ? colors.saffron : colors.textMuted} />
          <Text style={[styles.typeBtnText, !isShort && styles.typeBtnTextActive]}>Video</Text>
        </Pressable>
        <Pressable
          style={[styles.typeBtn, isShort && styles.typeBtnActive]}
          onPress={() => setIsShort(true)}
        >
          <MaterialCommunityIcons name="play-box-outline" size={20} color={isShort ? colors.saffron : colors.textMuted} />
          <Text style={[styles.typeBtnText, isShort && styles.typeBtnTextActive]}>Short</Text>
        </Pressable>
      </View>
    </View>
  );

  const renderStep2 = () => (
    <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
      {isUploading && (
        <View style={styles.progressWrap}>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${uploadProgress}%` }]} />
          </View>
          <Text style={styles.progressText}>{Math.round(uploadProgress)}% uploaded</Text>
        </View>
      )}

      <View style={styles.formGroup}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Enter video title"
          placeholderTextColor={colors.textMuted}
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          placeholder="Describe your video"
          placeholderTextColor={colors.textMuted}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryGrid}>
          {categories.filter(c => c !== 'All').map((cat) => (
            <Pressable
              key={cat}
              style={[styles.catChip, selectedCategory === cat && styles.catChipActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.catChipText, selectedCategory === cat && styles.catChipTextActive]}>
                {cat}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Tags (comma separated)</Text>
        <TextInput
          style={styles.textInput}
          placeholder="e.g. comedy, india, trending"
          placeholderTextColor={colors.textMuted}
          value={tags}
          onChangeText={setTags}
        />
      </View>

      <View style={styles.buttonRow}>
        <Pressable style={styles.backBtn} onPress={() => setStep(1)}>
          <Text style={styles.backBtnText}>Back</Text>
        </Pressable>
        <Pressable style={styles.nextBtn} onPress={() => setStep(3)}>
          <Text style={styles.nextBtnText}>Next</Text>
        </Pressable>
      </View>
      <View style={{ height: 120 }} />
    </ScrollView>
  );

  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <View style={styles.reviewCard}>
        <Ionicons name="checkmark-circle" size={48} color={colors.green} />
        <Text style={styles.reviewTitle}>Ready to Publish?</Text>
        <Text style={styles.reviewSubtitle}>
          {title || 'Untitled Video'} {'\u00B7'} {selectedCategory || 'No Category'}
        </Text>
      </View>

      <View style={styles.buttonRow}>
        <Pressable style={styles.backBtn} onPress={() => setStep(2)}>
          <Text style={styles.backBtnText}>Back</Text>
        </Pressable>
        <Pressable
          style={[styles.publishBtn, isUploading && { opacity: 0.6 }]}
          onPress={handlePublish}
          disabled={isUploading}
        >
          <Ionicons name="cloud-upload" size={18} color={colors.white} />
          <Text style={styles.publishBtnText}>
            {isUploading ? 'Publishing...' : 'Publish'}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopPad }]}>
      <TricolorBar />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Upload</Text>
        <View style={styles.stepIndicator}>
          {[1, 2, 3].map((s) => (
            <View
              key={s}
              style={[styles.stepDot, step >= s && styles.stepDotActive]}
            />
          ))}
        </View>
      </View>

      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}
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
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  stepIndicator: {
    flexDirection: 'row',
    gap: 6,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.bgCard,
  },
  stepDotActive: {
    backgroundColor: colors.saffron,
  },
  stepContent: {
    flex: 1,
    padding: 16,
  },
  uploadArea: {
    alignItems: 'center',
    paddingVertical: 40,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.bgCard,
    marginBottom: 20,
  },
  uploadIconWrap: {
    marginBottom: 16,
  },
  uploadTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  uploadSubtitle: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 20,
  },
  uploadOptions: {
    flexDirection: 'row',
    gap: 20,
  },
  uploadOption: {
    alignItems: 'center',
    gap: 6,
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.bgSecondary,
    width: 90,
  },
  uploadOptionText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.textSecondary,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeBtnActive: {
    borderColor: colors.saffron,
    backgroundColor: 'rgba(255,153,51,0.1)',
  },
  typeBtnText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.textMuted,
  },
  typeBtnTextActive: {
    color: colors.saffron,
  },
  progressWrap: {
    marginBottom: 16,
  },
  progressBg: {
    height: 6,
    backgroundColor: colors.bgCard,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.saffron,
    borderRadius: 3,
  },
  progressText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.saffron,
    textAlign: 'center',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textPrimary,
  },
  textArea: {
    height: 100,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  catChipActive: {
    backgroundColor: colors.saffron,
    borderColor: colors.saffron,
  },
  catChipText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.textSecondary,
  },
  catChipTextActive: {
    color: colors.white,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  backBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtnText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.textSecondary,
  },
  nextBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.saffron,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextBtnText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.white,
  },
  reviewCard: {
    alignItems: 'center',
    paddingVertical: 40,
    borderRadius: 16,
    backgroundColor: colors.bgCard,
    marginBottom: 20,
    gap: 12,
  },
  reviewTitle: {
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.textPrimary,
  },
  reviewSubtitle: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.textSecondary,
  },
  publishBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.green,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  publishBtnText: {
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.white,
  },
});
