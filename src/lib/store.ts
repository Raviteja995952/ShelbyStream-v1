import { create } from 'zustand';

export interface VideoData {
  id: string;
  title: string;
  description?: string;
  blobHash: string;
  views: number;
  creator: string;
  isPremium: boolean;
  thumbnailUrl: string;
  uploadAt?: string;
}

const initialVideos: VideoData[] = [
  { id: "1", title: "Cyberpunk City Drive", description: "A fast-paced city tour across Shelby's neon skylines.", blobHash: "0x12Fa...341B", views: 1250, creator: "0xABC...123", isPremium: false, thumbnailUrl: "https://images.unsplash.com/photo-1600109968840-777fc9a5b32f?w=600&auto=format&fit=crop", uploadAt: "2026-05-10" },
  { id: "2", title: "Aptos Move Tutorial - Advanced", description: "Advanced Aptos Move patterns for secure media payments.", blobHash: "0x89Df...FEa2", views: 320, creator: "0xDEF...456", isPremium: true, thumbnailUrl: "https://images.unsplash.com/photo-1639762681485-074b7f4facce?w=600&auto=format&fit=crop", uploadAt: "2026-05-12" },
  { id: "3", title: "Decentralized AI Agents 101", description: "Learn how autonomous Shelby agents handle distributed storage.", blobHash: "0x98AA...CC32", views: 9800, creator: "0x999...111", isPremium: false, thumbnailUrl: "https://images.unsplash.com/photo-1677442135136-760c813028c0?w=600&auto=format&fit=crop", uploadAt: "2026-05-08" },
  { id: "4", title: "Shelby Architecture Overview", description: "Deep dive into the Shelby blob placement and replication system.", blobHash: "0x9BA2...D123", views: 4200, creator: "0xFEA...543", isPremium: false, thumbnailUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&auto=format&fit=crop", uploadAt: "2026-05-09" }
];

interface AppState {
  isNetworkValid: boolean;
  setNetworkValid: (valid: boolean) => void;
  storageUsage: number;
  incrementStorage: (size: number) => void;
  userBalance: number;
  deductBalance: (amount: number) => void;
  addBalance: (amount: number) => void;
  videos: VideoData[];
  addVideo: (video: VideoData) => void;
  incrementVideoViews: (id: string, amount: number) => void;
  boostVideo: (id: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  isNetworkValid: false,
  setNetworkValid: (valid) => set({ isNetworkValid: valid }),
  storageUsage: 1204500, // mock usage bytes
  incrementStorage: (size) => set((state) => ({ storageUsage: state.storageUsage + size })),
  userBalance: 50, // mock Shelby USD balance starting at 50 for testing
  deductBalance: (amount) => set((state) => ({ userBalance: Math.max(0, state.userBalance - amount) })),
  addBalance: (amount) => set((state) => ({ userBalance: state.userBalance + amount })),
  videos: initialVideos,
  addVideo: (video) => set((state) => ({ videos: [video, ...state.videos] })),
  incrementVideoViews: (id, amount) => set((state) => ({ videos: state.videos.map((video) => video.id === id ? { ...video, views: video.views + amount } : video) })),
  boostVideo: (id) => set((state) => ({ videos: state.videos.map((video) => video.id === id ? { ...video, views: video.views + 250 } : video) })),
}));

export const MockVideos = initialVideos;
