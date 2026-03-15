export const categories = [
  'All', 'Bollywood', 'Cricket', 'News', 'Comedy',
  'Music', 'Food', 'Devotional', 'Tech', 'Education',
];

export interface VideoData {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  language: string;
  videoUrl: string;
  thumbnailUrl: string;
  uploadedBy: string;
  uploaderName: string;
  uploaderAvatar: string;
  views: number;
  likes: number;
  dislikes: number;
  comments: number;
  duration: number;
  isPublic: boolean;
  isShort: boolean;
  isLive: boolean;
  createdAt: string;
  subscribers: number;
}

export interface CommentData {
  id: string;
  videoId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  likes: number;
  createdAt: string;
}

export interface UserData {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  subscribers: number;
  createdAt: string;
}

const videoThumbnails = [
  'https://picsum.photos/seed/v1/640/360',
  'https://picsum.photos/seed/v2/640/360',
  'https://picsum.photos/seed/v3/640/360',
  'https://picsum.photos/seed/v4/640/360',
  'https://picsum.photos/seed/v5/640/360',
  'https://picsum.photos/seed/v6/640/360',
  'https://picsum.photos/seed/v7/640/360',
  'https://picsum.photos/seed/v8/640/360',
  'https://picsum.photos/seed/v9/640/360',
  'https://picsum.photos/seed/v10/640/360',
];

const sampleVideoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
const shortVideoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

export const sampleVideos: VideoData[] = [
  {
    id: '1',
    title: 'Bollywood Dance Mashup 2026 - Best Hits Collection',
    description: 'Enjoy the best Bollywood dance hits of 2026! This mashup features all the trending songs.',
    category: 'Bollywood',
    tags: ['bollywood', 'dance', 'mashup', '2026'],
    language: 'Hindi',
    videoUrl: sampleVideoUrl,
    thumbnailUrl: videoThumbnails[0],
    uploadedBy: 'user1',
    uploaderName: 'BollyBeats Official',
    uploaderAvatar: 'BB',
    views: 2450000,
    likes: 45000,
    dislikes: 1200,
    comments: 3400,
    duration: 845,
    isPublic: true,
    isShort: false,
    isLive: false,
    createdAt: '2026-03-10T10:00:00Z',
    subscribers: 5200000,
  },
  {
    id: '2',
    title: 'India vs Australia T20 Highlights - Epic Finish!',
    description: 'Watch the incredible last over finish in the India vs Australia T20 match.',
    category: 'Cricket',
    tags: ['cricket', 'india', 'australia', 't20'],
    language: 'English',
    videoUrl: sampleVideoUrl,
    thumbnailUrl: videoThumbnails[1],
    uploadedBy: 'user2',
    uploaderName: 'Cricket Fever',
    uploaderAvatar: 'CF',
    views: 8900000,
    likes: 120000,
    dislikes: 5600,
    comments: 15000,
    duration: 1230,
    isPublic: true,
    isShort: false,
    isLive: false,
    createdAt: '2026-03-12T14:30:00Z',
    subscribers: 12000000,
  },
  {
    id: '3',
    title: 'Breaking News: Budget 2026 Key Highlights',
    description: 'All the key highlights from the Union Budget 2026. Tax changes, new policies, and more.',
    category: 'News',
    tags: ['news', 'budget', '2026', 'india'],
    language: 'Hindi',
    videoUrl: sampleVideoUrl,
    thumbnailUrl: videoThumbnails[2],
    uploadedBy: 'user3',
    uploaderName: 'India Today Live',
    uploaderAvatar: 'IT',
    views: 3200000,
    likes: 28000,
    dislikes: 8900,
    comments: 7600,
    duration: 2100,
    isPublic: true,
    isShort: false,
    isLive: true,
    createdAt: '2026-03-14T08:00:00Z',
    subscribers: 25000000,
  },
  {
    id: '4',
    title: 'Stand-Up Comedy - Desi Problems in America',
    description: 'Hilarious take on everyday desi problems when living abroad.',
    category: 'Comedy',
    tags: ['comedy', 'standup', 'desi', 'nri'],
    language: 'Hindi',
    videoUrl: sampleVideoUrl,
    thumbnailUrl: videoThumbnails[3],
    uploadedBy: 'user4',
    uploaderName: 'Comedy Central India',
    uploaderAvatar: 'CC',
    views: 1500000,
    likes: 67000,
    dislikes: 2300,
    comments: 4500,
    duration: 720,
    isPublic: true,
    isShort: false,
    isLive: false,
    createdAt: '2026-03-08T16:00:00Z',
    subscribers: 8500000,
  },
  {
    id: '5',
    title: 'Classical Raag Yaman - Live Concert Performance',
    description: 'Mesmerizing live performance of Raag Yaman by renowned artists.',
    category: 'Music',
    tags: ['music', 'classical', 'raag', 'yaman'],
    language: 'Hindi',
    videoUrl: sampleVideoUrl,
    thumbnailUrl: videoThumbnails[4],
    uploadedBy: 'user5',
    uploaderName: 'Sangeet Academy',
    uploaderAvatar: 'SA',
    views: 890000,
    likes: 34000,
    dislikes: 500,
    comments: 2100,
    duration: 3600,
    isPublic: true,
    isShort: false,
    isLive: false,
    createdAt: '2026-03-05T20:00:00Z',
    subscribers: 3400000,
  },
  {
    id: '6',
    title: 'Street Food Tour Mumbai - Best Vada Pav Spots',
    description: 'Join us on a delicious street food tour of Mumbai!',
    category: 'Food',
    tags: ['food', 'mumbai', 'streetfood', 'vadapav'],
    language: 'Hindi',
    videoUrl: sampleVideoUrl,
    thumbnailUrl: videoThumbnails[5],
    uploadedBy: 'user6',
    uploaderName: 'Foodie India',
    uploaderAvatar: 'FI',
    views: 2100000,
    likes: 56000,
    dislikes: 1800,
    comments: 5600,
    duration: 980,
    isPublic: true,
    isShort: false,
    isLive: false,
    createdAt: '2026-03-11T12:00:00Z',
    subscribers: 7800000,
  },
  {
    id: '7',
    title: 'Morning Aarti - Varanasi Ganga Aarti Live',
    description: 'Experience the divine Ganga Aarti from the ghats of Varanasi.',
    category: 'Devotional',
    tags: ['devotional', 'aarti', 'varanasi', 'ganga'],
    language: 'Hindi',
    videoUrl: sampleVideoUrl,
    thumbnailUrl: videoThumbnails[6],
    uploadedBy: 'user7',
    uploaderName: 'Spiritual India',
    uploaderAvatar: 'SI',
    views: 4500000,
    likes: 89000,
    dislikes: 300,
    comments: 6700,
    duration: 1500,
    isPublic: true,
    isShort: false,
    isLive: false,
    createdAt: '2026-03-09T05:00:00Z',
    subscribers: 15000000,
  },
  {
    id: '8',
    title: 'iPhone 18 Review - Is It Worth It in India?',
    description: 'Complete review of the iPhone 18 with India pricing and availability.',
    category: 'Tech',
    tags: ['tech', 'iphone', 'review', 'apple'],
    language: 'English',
    videoUrl: sampleVideoUrl,
    thumbnailUrl: videoThumbnails[7],
    uploadedBy: 'user8',
    uploaderName: 'Tech Guru India',
    uploaderAvatar: 'TG',
    views: 1800000,
    likes: 42000,
    dislikes: 3400,
    comments: 8900,
    duration: 1100,
    isPublic: true,
    isShort: false,
    isLive: false,
    createdAt: '2026-03-13T09:00:00Z',
    subscribers: 6200000,
  },
];

export const sampleShorts: VideoData[] = [
  {
    id: 's1',
    title: 'Epic Cricket Shot! #cricket #india',
    description: 'What a shot!',
    category: 'Cricket',
    tags: ['cricket', 'shorts'],
    language: 'Hindi',
    videoUrl: shortVideoUrl,
    thumbnailUrl: 'https://picsum.photos/seed/s1/360/640',
    uploadedBy: 'user2',
    uploaderName: 'Cricket Fever',
    uploaderAvatar: 'CF',
    views: 5600000,
    likes: 230000,
    dislikes: 4500,
    comments: 12000,
    duration: 30,
    isPublic: true,
    isShort: true,
    isLive: false,
    createdAt: '2026-03-14T10:00:00Z',
    subscribers: 12000000,
  },
  {
    id: 's2',
    title: 'Butter Chicken in 60 Seconds #cooking #food',
    description: 'Quick butter chicken recipe!',
    category: 'Food',
    tags: ['food', 'cooking', 'shorts'],
    language: 'Hindi',
    videoUrl: shortVideoUrl,
    thumbnailUrl: 'https://picsum.photos/seed/s2/360/640',
    uploadedBy: 'user6',
    uploaderName: 'Foodie India',
    uploaderAvatar: 'FI',
    views: 3200000,
    likes: 145000,
    dislikes: 2300,
    comments: 8900,
    duration: 45,
    isPublic: true,
    isShort: true,
    isLive: false,
    createdAt: '2026-03-13T15:00:00Z',
    subscribers: 7800000,
  },
  {
    id: 's3',
    title: 'Bollywood Dance Move Tutorial #dance #bollywood',
    description: 'Learn this trending move!',
    category: 'Bollywood',
    tags: ['dance', 'bollywood', 'shorts'],
    language: 'Hindi',
    videoUrl: shortVideoUrl,
    thumbnailUrl: 'https://picsum.photos/seed/s3/360/640',
    uploadedBy: 'user1',
    uploaderName: 'BollyBeats Official',
    uploaderAvatar: 'BB',
    views: 7800000,
    likes: 340000,
    dislikes: 6700,
    comments: 15000,
    duration: 28,
    isPublic: true,
    isShort: true,
    isLive: false,
    createdAt: '2026-03-12T18:00:00Z',
    subscribers: 5200000,
  },
  {
    id: 's4',
    title: 'Comedy Skit - Indian Parents #comedy',
    description: 'Every Indian kid relates to this!',
    category: 'Comedy',
    tags: ['comedy', 'parents', 'shorts'],
    language: 'Hindi',
    videoUrl: shortVideoUrl,
    thumbnailUrl: 'https://picsum.photos/seed/s4/360/640',
    uploadedBy: 'user4',
    uploaderName: 'Comedy Central India',
    uploaderAvatar: 'CC',
    views: 4100000,
    likes: 198000,
    dislikes: 3200,
    comments: 11000,
    duration: 35,
    isPublic: true,
    isShort: true,
    isLive: false,
    createdAt: '2026-03-11T12:00:00Z',
    subscribers: 8500000,
  },
];

export const sampleComments: CommentData[] = [
  {
    id: 'c1',
    videoId: '1',
    userId: 'u1',
    userName: 'Priya Sharma',
    userAvatar: 'PS',
    text: 'Amazing mashup! Love the song selection',
    likes: 234,
    createdAt: '2026-03-14T12:00:00Z',
  },
  {
    id: 'c2',
    videoId: '1',
    userId: 'u2',
    userName: 'Rahul Kumar',
    userAvatar: 'RK',
    text: 'Best Bollywood mashup of 2026! Keep it up',
    likes: 156,
    createdAt: '2026-03-14T11:30:00Z',
  },
  {
    id: 'c3',
    videoId: '1',
    userId: 'u3',
    userName: 'Ananya Patel',
    userAvatar: 'AP',
    text: 'Which song is at 3:45? Love it!',
    likes: 89,
    createdAt: '2026-03-14T10:00:00Z',
  },
  {
    id: 'c4',
    videoId: '2',
    userId: 'u4',
    userName: 'Vikram Singh',
    userAvatar: 'VS',
    text: 'What a finish! India India!',
    likes: 567,
    createdAt: '2026-03-13T20:00:00Z',
  },
  {
    id: 'c5',
    videoId: '2',
    userId: 'u5',
    userName: 'Meera Joshi',
    userAvatar: 'MJ',
    text: 'Dhoni would be proud of that last over!',
    likes: 890,
    createdAt: '2026-03-13T19:00:00Z',
  },
];

export const sampleUser: UserData = {
  id: 'currentUser',
  name: 'Arjun Mehta',
  email: 'arjun@example.com',
  avatar: 'AM',
  bio: 'Content creator from Mumbai. Love cricket, food and tech!',
  subscribers: 1250,
  createdAt: '2025-01-15T10:00:00Z',
};

export const trendingSearches = [
  'IPL 2026 Highlights',
  'Budget 2026 Analysis',
  'New Bollywood Songs',
  'Street Food India',
  'Tech Reviews 2026',
  'Yoga for Beginners',
];
