import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as VideoThumbnails from 'expo-video-thumbnails';
import { Image } from 'expo-image';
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
import { categories, type VideoData } from '@/constants/data';
import { TricolorBar } from '@/components/layout/TricolorBar';
import { useAuthStore } from '@/store/useAuthStore';
import { useVideoStore } from '@/store/useVideoStore';

type Step = 1 | 2 | 3;

export default function UploadScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const addVideo = useVideoStore((s) => s.addVideo);
  const [step, setStep] = useState<Step>(1);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [thumbnailUri, setThumbnailUri] = useState<string | null>(null);
  const [customThumbnail, setCustomThumbnail] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [tags, setTags] = useState('');
  const [isShort, setIsShort] = useState(false);
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const webTopPad = Platform.OS === 'web' ? 67 : 0;

  const generateThumbnail = async (videoUri: string) => {
    try {
      const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
        time: 1000,
        quality: 0.7,
      });
      setThumbnailUri(uri);
    } catch {
      setThumbnailUri(null);
    }
  };

  const pickVideo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      quality: 1,
    });
    if (!result.canceled) {
      const asset = result.assets[0];
      setSelectedFile(asset.uri);
      setVideoDuration(asset.duration ? Math.round(asset.duration / 1000) : 0);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await generateThumbnail(asset.uri);
      setStep(2);
    }
  };

  const pickThumbnail = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
      aspect: [16, 9],
    });
    if (!result.canceled) {
      setCustomThumbnail(result.assets[0].uri);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const useDemoVideo = () => {
    const demoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
    setSelectedFile(demoUrl);
    setVideoDuration(596);
    setThumbnailUri(null);
    setStep(2);
  };

  const getFinalThumbnail = (): string => {
    if (customThumbnail) return customThumbnail;
    if (thumbnailUri) return thumbnailUri;
    const seed = 'user_' + Date.now();
    return `https://picsum.photos/seed/${seed}/640/360`;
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

        const finalThumbnail = getFinalThumbnail();

        const newVideo: VideoData = {
          id: 'user_' + Date.now().toString(),
          title: title.trim(),
          description: description.trim(),
          category: selectedCategory || 'Education',
          tags: tags.split(',').map(t => t.trim()).filter(Boolean),
          language: 'Hindi',
          videoUrl: selectedFile || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          thumbnailUrl: finalThumbnail,
          uploadedBy: 'currentUser',
          uploaderName: user?.name || 'You',
          uploaderAvatar: user?.avatar || 'U',
          views: 0,
          likes: 0,
          dislikes: 0,
          comments: 0,
          duration: videoDuration || (isShort ? Math.floor(Math.random() * 45) + 15 : Math.floor(Math.random() * 600) + 120),
          isPublic: visibility === 'public',
          isShort,
          isLive: false,
          createdAt: new Date().toISOString(),
          subscribers: user?.subscribers || 0,
        };

        addVideo(newVideo);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Toast.show({ type: 'success', text1: 'Video published!', text2: 'Your video is now live on the home feed' });
        setStep(1);
        setSelectedFile(null);
        setThumbnailUri(null);
        setCustomThumbnail(null);
        setTitle('');
        setDescription('');
        setSelectedCategory('');
        setTags('');
        setVideoDuration(0);
        setTimeout(() => {
          router.replace('/(main)');
        }, 500);
      }
      setUploadProgress(Math.min(progress, 100));
    }, 300);
  };

  const currentThumbnail = customThumbnail || thumbnailUri;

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

      <Pressable style={styles.skipBtn} onPress={useDemoVideo}>
        <Text style={styles.skipBtnText}>Use demo video (Big Buck Bunny)</Text>
      </Pressable>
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

      {selectedFile && selectedFile !== 'mock' && (
        <View style={styles.previewSection}>
          <Text style={styles.label}>Video Preview</Text>
          <View style={styles.videoPreviewWrap}>
            {currentThumbnail ? (
              <Image source={{ uri: currentThumbnail }} style={styles.videoPreviewImg} contentFit="cover" />
            ) : (
              <View style={styles.videoPreviewPlaceholder}>
                <Ionicons name="videocam" size={32} color={colors.saffron} />
                <Text style={styles.previewPlaceholderText}>Video selected</Text>
              </View>
            )}
            <View style={styles.videoPreviewOverlay}>
              <View style={styles.playIconOverlay}>
                <Ionicons name="play" size={20} color={colors.white} />
              </View>
              {videoDuration > 0 && (
                <View style={styles.durationBadge}>
                  <Text style={styles.durationBadgeText}>
                    {Math.floor(videoDuration / 60)}:{(videoDuration % 60).toString().padStart(2, '0')}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      )}

      <View style={styles.thumbnailSection}>
        <Text style={styles.label}>Thumbnail</Text>
        <View style={styles.thumbnailRow}>
          {currentThumbnail ? (
            <Pressable style={styles.thumbnailPreviewWrap} onPress={pickThumbnail}>
              <Image source={{ uri: currentThumbnail }} style={styles.thumbnailPreviewImg} contentFit="cover" />
              <View style={styles.thumbnailEditBadge}>
                <Ionicons name="pencil" size={12} color={colors.white} />
              </View>
            </Pressable>
          ) : (
            <View style={styles.thumbnailPlaceholder}>
              <Ionicons name="image-outline" size={24} color={colors.textMuted} />
              <Text style={styles.thumbnailPlaceholderText}>Auto-generated</Text>
            </View>
          )}
          <View style={styles.thumbnailActions}>
            <Pressable style={styles.thumbnailActionBtn} onPress={pickThumbnail}>
              <Ionicons name="image" size={16} color={colors.saffron} />
              <Text style={styles.thumbnailActionText}>Custom Thumbnail</Text>
            </Pressable>
            {customThumbnail && (
              <Pressable
                style={styles.thumbnailActionBtn}
                onPress={() => setCustomThumbnail(null)}
              >
                <Ionicons name="refresh" size={16} color={colors.textMuted} />
                <Text style={[styles.thumbnailActionText, { color: colors.textMuted }]}>
                  Use Auto
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Title *</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Enter video title"
          placeholderTextColor={colors.textMuted}
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />
        <Text style={styles.charCount}>{title.length}/100</Text>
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

      <View style={styles.formGroup}>
        <Text style={styles.label}>Visibility</Text>
        <View style={styles.typeRow}>
          <Pressable
            style={[styles.typeBtn, visibility === 'public' && styles.typeBtnActive]}
            onPress={() => setVisibility('public')}
          >
            <Ionicons name="globe-outline" size={18} color={visibility === 'public' ? colors.saffron : colors.textMuted} />
            <Text style={[styles.typeBtnText, visibility === 'public' && styles.typeBtnTextActive]}>Public</Text>
          </Pressable>
          <Pressable
            style={[styles.typeBtn, visibility === 'private' && styles.typeBtnActive]}
            onPress={() => setVisibility('private')}
          >
            <Ionicons name="lock-closed-outline" size={18} color={visibility === 'private' ? colors.saffron : colors.textMuted} />
            <Text style={[styles.typeBtnText, visibility === 'private' && styles.typeBtnTextActive]}>Private</Text>
          </Pressable>
        </View>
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
        {currentThumbnail ? (
          <View style={styles.reviewThumbWrap}>
            <Image source={{ uri: currentThumbnail }} style={styles.reviewThumb} contentFit="cover" />
            <View style={styles.reviewThumbOverlay}>
              <Ionicons name="play-circle" size={36} color="rgba(255,255,255,0.9)" />
            </View>
          </View>
        ) : (
          <Ionicons name="checkmark-circle" size={48} color={colors.green} />
        )}
        <Text style={styles.reviewTitle}>Ready to Publish?</Text>
        <Text style={styles.reviewSubtitle}>
          {title || 'Untitled Video'} {'\u00B7'} {selectedCategory || 'No Category'}
        </Text>
        <View style={styles.reviewMeta}>
          <View style={styles.reviewTag}>
            <Ionicons name={isShort ? 'phone-portrait-outline' : 'videocam-outline'} size={14} color={colors.saffron} />
            <Text style={styles.reviewTagText}>{isShort ? 'Short' : 'Video'}</Text>
          </View>
          <View style={styles.reviewTag}>
            <Ionicons name={visibility === 'public' ? 'globe-outline' : 'lock-closed-outline'} size={14} color={colors.saffron} />
            <Text style={styles.reviewTagText}>{visibility === 'public' ? 'Public' : 'Private'}</Text>
          </View>
          {videoDuration > 0 && (
            <View style={styles.reviewTag}>
              <Ionicons name="time-outline" size={14} color={colors.saffron} />
              <Text style={styles.reviewTagText}>
                {Math.floor(videoDuration / 60)}:{(videoDuration % 60).toString().padStart(2, '0')}
              </Text>
            </View>
          )}
        </View>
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
  skipBtn: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 16,
    borderRadius: 12,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  skipBtnText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
  },
  previewSection: {
    marginBottom: 16,
  },
  videoPreviewWrap: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.bgCard,
    position: 'relative',
  },
  videoPreviewImg: {
    width: '100%',
    height: '100%',
  },
  videoPreviewPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  previewPlaceholderText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
  videoPreviewOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIconOverlay: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationBadgeText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.white,
  },
  thumbnailSection: {
    marginBottom: 16,
  },
  thumbnailRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  thumbnailPreviewWrap: {
    width: 120,
    height: 68,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  thumbnailPreviewImg: {
    width: '100%',
    height: '100%',
  },
  thumbnailEditBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.saffron,
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnailPlaceholder: {
    width: 120,
    height: 68,
    borderRadius: 8,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  thumbnailPlaceholderText: {
    fontFamily: fonts.regular,
    fontSize: 9,
    color: colors.textMuted,
  },
  thumbnailActions: {
    flex: 1,
    gap: 8,
  },
  thumbnailActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbnailActionText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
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
  charCount: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: 4,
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
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: colors.bgCard,
    marginBottom: 20,
    gap: 12,
  },
  reviewThumbWrap: {
    width: '100%',
    height: 160,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 4,
  },
  reviewThumb: {
    width: '100%',
    height: '100%',
  },
  reviewThumbOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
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
  reviewMeta: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  reviewTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255,153,51,0.1)',
    borderWidth: 1,
    borderColor: colors.saffron,
  },
  reviewTagText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    color: colors.saffron,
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
