import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { sampleComments, sampleShorts, sampleVideos, type CommentData, type VideoData } from '@/constants/data';

interface VideoState {
  videos: VideoData[];
  shorts: VideoData[];
  userVideos: VideoData[];
  savedVideos: string[];
  watchLaterVideos: string[];
  watchHistory: string[];
  likedVideos: string[];
  dislikedVideos: string[];
  subscribedChannels: string[];
  comments: CommentData[];
  selectedCategory: string;
  searchQuery: string;
  recentSearches: string[];
  playlists: { id: string; name: string; videoIds: string[] }[];

  setCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  removeRecentSearch: (query: string) => void;
  toggleSave: (videoId: string) => void;
  toggleWatchLater: (videoId: string) => void;
  addToHistory: (videoId: string) => void;
  clearHistory: () => void;
  toggleLike: (videoId: string) => void;
  toggleDislike: (videoId: string) => void;
  toggleSubscribe: (channelId: string) => void;
  addComment: (videoId: string, text: string, userName: string) => void;
  incrementViews: (videoId: string) => void;
  addVideo: (video: VideoData) => void;
  deleteUserVideo: (videoId: string) => void;
  createPlaylist: (name: string) => void;
  addToPlaylist: (playlistId: string, videoId: string) => void;
  removeFromPlaylist: (playlistId: string, videoId: string) => void;
  loadData: () => Promise<void>;
  getFilteredVideos: () => VideoData[];
  getVideoById: (id: string) => VideoData | undefined;
  getCommentsByVideoId: (videoId: string) => CommentData[];
  getVideosByChannel: (channelId: string) => VideoData[];
  searchVideos: (query: string) => VideoData[];
  getTrendingVideos: () => VideoData[];
  getSubscriptionVideos: () => VideoData[];
  getLiveVideos: () => VideoData[];
}

export const useVideoStore = create<VideoState>((set, get) => ({
  videos: sampleVideos,
  shorts: sampleShorts,
  userVideos: [],
  savedVideos: [],
  watchLaterVideos: [],
  watchHistory: [],
  likedVideos: [],
  dislikedVideos: [],
  subscribedChannels: [],
  comments: sampleComments,
  selectedCategory: 'All',
  searchQuery: '',
  recentSearches: [],
  playlists: [
    { id: 'favorites', name: 'Favorites', videoIds: [] },
    { id: 'music', name: 'Music Playlist', videoIds: [] },
  ],

  setCategory: (category: string) => set({ selectedCategory: category }),
  setSearchQuery: (query: string) => set({ searchQuery: query }),

  addRecentSearch: (query: string) => {
    const { recentSearches } = get();
    const updated = [query, ...recentSearches.filter(s => s !== query)].slice(0, 10);
    set({ recentSearches: updated });
    AsyncStorage.setItem('recentSearches', JSON.stringify(updated));
  },

  clearRecentSearches: () => {
    set({ recentSearches: [] });
    AsyncStorage.removeItem('recentSearches');
  },

  removeRecentSearch: (query: string) => {
    const { recentSearches } = get();
    const updated = recentSearches.filter(s => s !== query);
    set({ recentSearches: updated });
    AsyncStorage.setItem('recentSearches', JSON.stringify(updated));
  },

  toggleSave: (videoId: string) => {
    const { savedVideos } = get();
    const updated = savedVideos.includes(videoId)
      ? savedVideos.filter(id => id !== videoId)
      : [...savedVideos, videoId];
    set({ savedVideos: updated });
    AsyncStorage.setItem('savedVideos', JSON.stringify(updated));
  },

  toggleWatchLater: (videoId: string) => {
    const { watchLaterVideos } = get();
    const updated = watchLaterVideos.includes(videoId)
      ? watchLaterVideos.filter(id => id !== videoId)
      : [...watchLaterVideos, videoId];
    set({ watchLaterVideos: updated });
    AsyncStorage.setItem('watchLaterVideos', JSON.stringify(updated));
  },

  addToHistory: (videoId: string) => {
    const { watchHistory } = get();
    const updated = [videoId, ...watchHistory.filter(id => id !== videoId)].slice(0, 100);
    set({ watchHistory: updated });
    AsyncStorage.setItem('watchHistory', JSON.stringify(updated));
  },

  clearHistory: () => {
    set({ watchHistory: [] });
    AsyncStorage.removeItem('watchHistory');
  },

  toggleLike: (videoId: string) => {
    const { likedVideos, dislikedVideos, videos, userVideos } = get();
    let updatedLiked: string[];
    let updatedDisliked = dislikedVideos;
    const updatedVideos = [...videos];
    const updatedUserVideos = [...userVideos];

    const updateLikes = (arr: VideoData[], delta: number) => {
      const v = arr.find(v => v.id === videoId);
      if (v) v.likes += delta;
    };
    const updateDislikes = (arr: VideoData[], delta: number) => {
      const v = arr.find(v => v.id === videoId);
      if (v) v.dislikes += delta;
    };

    if (likedVideos.includes(videoId)) {
      updatedLiked = likedVideos.filter(id => id !== videoId);
      updateLikes(updatedVideos, -1);
      updateLikes(updatedUserVideos, -1);
    } else {
      updatedLiked = [...likedVideos, videoId];
      updateLikes(updatedVideos, 1);
      updateLikes(updatedUserVideos, 1);
      if (dislikedVideos.includes(videoId)) {
        updatedDisliked = dislikedVideos.filter(id => id !== videoId);
        updateDislikes(updatedVideos, -1);
        updateDislikes(updatedUserVideos, -1);
      }
    }
    set({ likedVideos: updatedLiked, dislikedVideos: updatedDisliked, videos: updatedVideos, userVideos: updatedUserVideos });
  },

  toggleDislike: (videoId: string) => {
    const { dislikedVideos, likedVideos, videos, userVideos } = get();
    let updatedDisliked: string[];
    let updatedLiked = likedVideos;
    const updatedVideos = [...videos];
    const updatedUserVideos = [...userVideos];

    const updateLikes = (arr: VideoData[], delta: number) => {
      const v = arr.find(v => v.id === videoId);
      if (v) v.likes += delta;
    };
    const updateDislikes = (arr: VideoData[], delta: number) => {
      const v = arr.find(v => v.id === videoId);
      if (v) v.dislikes += delta;
    };

    if (dislikedVideos.includes(videoId)) {
      updatedDisliked = dislikedVideos.filter(id => id !== videoId);
      updateDislikes(updatedVideos, -1);
      updateDislikes(updatedUserVideos, -1);
    } else {
      updatedDisliked = [...dislikedVideos, videoId];
      updateDislikes(updatedVideos, 1);
      updateDislikes(updatedUserVideos, 1);
      if (likedVideos.includes(videoId)) {
        updatedLiked = likedVideos.filter(id => id !== videoId);
        updateLikes(updatedVideos, -1);
        updateLikes(updatedUserVideos, -1);
      }
    }
    set({ dislikedVideos: updatedDisliked, likedVideos: updatedLiked, videos: updatedVideos, userVideos: updatedUserVideos });
  },

  toggleSubscribe: (channelId: string) => {
    const { subscribedChannels } = get();
    const updated = subscribedChannels.includes(channelId)
      ? subscribedChannels.filter(id => id !== channelId)
      : [...subscribedChannels, channelId];
    set({ subscribedChannels: updated });
    AsyncStorage.setItem('subscribedChannels', JSON.stringify(updated));
  },

  addComment: (videoId: string, text: string, userName: string) => {
    const { comments } = get();
    const newComment: CommentData = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      videoId,
      userId: 'currentUser',
      userName,
      userAvatar: userName.split(' ').map(n => n[0]).join('').toUpperCase(),
      text,
      likes: 0,
      createdAt: new Date().toISOString(),
    };
    set({ comments: [newComment, ...comments] });
  },

  incrementViews: (videoId: string) => {
    const { videos, userVideos } = get();
    const updatedVideos = videos.map(v =>
      v.id === videoId ? { ...v, views: v.views + 1 } : v
    );
    const updatedUserVideos = userVideos.map(v =>
      v.id === videoId ? { ...v, views: v.views + 1 } : v
    );
    set({ videos: updatedVideos, userVideos: updatedUserVideos });
  },

  addVideo: (video: VideoData) => {
    const { videos, userVideos, shorts } = get();
    const updatedUserVideos = [video, ...userVideos];
    if (video.isShort) {
      set({ shorts: [video, ...shorts], userVideos: updatedUserVideos });
    } else {
      set({ videos: [video, ...videos], userVideos: updatedUserVideos });
    }
    AsyncStorage.setItem('userVideos', JSON.stringify(updatedUserVideos));
  },

  deleteUserVideo: (videoId: string) => {
    const { videos, shorts, userVideos } = get();
    const updatedUserVideos = userVideos.filter(v => v.id !== videoId);
    set({
      videos: videos.filter(v => v.id !== videoId),
      shorts: shorts.filter(v => v.id !== videoId),
      userVideos: updatedUserVideos,
    });
    AsyncStorage.setItem('userVideos', JSON.stringify(updatedUserVideos));
  },

  createPlaylist: (name: string) => {
    const { playlists } = get();
    const newPlaylist = { id: Date.now().toString(), name, videoIds: [] };
    set({ playlists: [...playlists, newPlaylist] });
  },

  addToPlaylist: (playlistId: string, videoId: string) => {
    const { playlists } = get();
    const updated = playlists.map(p =>
      p.id === playlistId && !p.videoIds.includes(videoId)
        ? { ...p, videoIds: [...p.videoIds, videoId] }
        : p
    );
    set({ playlists: updated });
  },

  removeFromPlaylist: (playlistId: string, videoId: string) => {
    const { playlists } = get();
    const updated = playlists.map(p =>
      p.id === playlistId
        ? { ...p, videoIds: p.videoIds.filter(id => id !== videoId) }
        : p
    );
    set({ playlists: updated });
  },

  loadData: async () => {
    try {
      const [saved, history, recent, subs, watchLater, storedUserVideos] = await Promise.all([
        AsyncStorage.getItem('savedVideos'),
        AsyncStorage.getItem('watchHistory'),
        AsyncStorage.getItem('recentSearches'),
        AsyncStorage.getItem('subscribedChannels'),
        AsyncStorage.getItem('watchLaterVideos'),
        AsyncStorage.getItem('userVideos'),
      ]);
      const parsedUserVideos: VideoData[] = storedUserVideos ? JSON.parse(storedUserVideos) : [];
      const { videos, shorts } = get();
      const existingIds = new Set(videos.map(v => v.id));
      const existingShortIds = new Set(shorts.map(v => v.id));
      const newVideos = parsedUserVideos.filter(v => !v.isShort && !existingIds.has(v.id));
      const newShorts = parsedUserVideos.filter(v => v.isShort && !existingShortIds.has(v.id));
      set({
        savedVideos: saved ? JSON.parse(saved) : [],
        watchHistory: history ? JSON.parse(history) : [],
        recentSearches: recent ? JSON.parse(recent) : [],
        subscribedChannels: subs ? JSON.parse(subs) : [],
        watchLaterVideos: watchLater ? JSON.parse(watchLater) : [],
        userVideos: parsedUserVideos,
        videos: [...newVideos, ...videos],
        shorts: [...newShorts, ...shorts],
      });
    } catch {
      // ignore
    }
  },

  getFilteredVideos: () => {
    const { videos, selectedCategory } = get();
    if (selectedCategory === 'All') return videos;
    return videos.filter(v => v.category === selectedCategory);
  },

  getVideoById: (id: string) => {
    const { videos, shorts, userVideos } = get();
    const allMap = new Map<string, VideoData>();
    [...videos, ...shorts, ...userVideos].forEach(v => { if (!allMap.has(v.id)) allMap.set(v.id, v); });
    return allMap.get(id);
  },

  getCommentsByVideoId: (videoId: string) => {
    const { comments } = get();
    return comments.filter(c => c.videoId === videoId);
  },

  getVideosByChannel: (channelId: string) => {
    const { videos, userVideos } = get();
    const all = [...videos, ...userVideos];
    const unique = all.filter((v, i, arr) => arr.findIndex(x => x.id === v.id) === i);
    return unique.filter(v => v.uploadedBy === channelId);
  },

  searchVideos: (query: string) => {
    const { videos, userVideos } = get();
    const all = [...videos, ...userVideos];
    const unique = all.filter((v, i, arr) => arr.findIndex(x => x.id === v.id) === i);
    const q = query.toLowerCase();
    return unique.filter(v =>
      v.title.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q) ||
      v.uploaderName.toLowerCase().includes(q) ||
      v.tags.some(t => t.toLowerCase().includes(q))
    );
  },

  getTrendingVideos: () => {
    const { videos } = get();
    return [...videos].sort((a, b) => b.views - a.views);
  },

  getSubscriptionVideos: () => {
    const { videos, subscribedChannels } = get();
    return videos.filter(v => subscribedChannels.includes(v.uploadedBy));
  },

  getLiveVideos: () => {
    const { videos } = get();
    return videos.filter(v => v.isLive);
  },
}));
