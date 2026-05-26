"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { useFees, FEE_SCHEDULE } from "@/hooks/useFees";
import { useAppStore } from "@/lib/store";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Shield, ThumbsUp, Heart, Share2, Zap, PlaySquare, Award } from "lucide-react";
import { motion } from "framer-motion";
import { ShelbyNodeClient } from "@shelby-protocol/sdk/node";
import { Network } from "@aptos-labs/ts-sdk";

export default function WatchPage() {
  const params = useParams();
  const videoId = params?.id as string;
  const videos = useAppStore((state) => state.videos);
  const { incrementVideoViews } = useAppStore();
  const video = videos.find((v) => v.id === videoId) || videos[0];

  const { processFee } = useFees();
  const [hasAccess, setHasAccess] = useState(!video?.isPremium);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTipModal, setShowTipModal] = useState(false);
  const [tipSuccess, setTipSuccess] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoadingVideo, setIsLoadingVideo] = useState(false);

  // Initialize Shelby client
  const shelbyClient = new ShelbyNodeClient({
    network: Network.SHELBYNET,
    apiKey: process.env.NEXT_PUBLIC_SHELBY_API_KEY,
  });

  const handlePurchaseAccess = async () => {
    const success = await processFee(FEE_SCHEDULE.STREAM_ACCESS, `Premium Stream Access: ${video.title}`);
    if (success) setHasAccess(true);
  };

  const handleTip = async (amount: number) => {
    const success = await processFee(amount, `Tip to Creator: ${video.creator}`);
    if (success) {
      setTipSuccess(true);
      setTimeout(() => {
        setTipSuccess(false);
        setShowTipModal(false);
      }, 2000);
    }
  };

  const loadVideoFromShelby = async () => {
    if (!video?.blobHash || !hasAccess) return;

    setIsLoadingVideo(true);
    try {
      // Download blob from Shelby
      const shelbyBlob = await shelbyClient.download({
        account: video.creator,
        blobName: video.blobHash,
      });

      // Convert stream to blob for video playback
      const chunks: Uint8Array[] = [];
      const reader = shelbyBlob.readable.getReader();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
      }

      const blob = new Blob(chunks as BlobPart[], { type: 'video/mp4' });
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
    } catch (error) {
      console.error("Failed to load video from Shelby:", error);
      // Fallback to thumbnail or show error
    } finally {
      setIsLoadingVideo(false);
    }
  };

  useEffect(() => {
    if (video) {
      setHasAccess(!video.isPremium);
      incrementVideoViews(video.id, 1);

      // Load video if user has access
      if (!video.isPremium || hasAccess) {
        loadVideoFromShelby();
      }
    }
  }, [video, hasAccess, incrementVideoViews]);

  if (!video) return null;

  return (
    <div className="w-full flex-1 flex flex-col lg:flex-row gap-8 pb-10 mt-4">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col gap-6">
        <Card glow className="w-full aspect-video flex flex-col items-center justify-center relative overflow-hidden group border-[var(--primary)]/20 shadow-[0_0_30px_rgba(0,240,255,0.05)]">
          {!hasAccess ? (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md p-6 text-center">
              <Shield size={48} className="text-[var(--warning)] mb-4 animate-pulse relative z-10" />
              <h2 className="text-2xl font-black text-white mb-2 relative z-10">Premium Content</h2>
              <p className="text-gray-400 mb-6 max-w-md relative z-10">This media is token-gated by the creator. Purchase a stream access key via Aptos to unlock the blob from Shelby storage.</p>
              <Button size="lg" className="bg-[var(--warning)]/10 text-[var(--warning)] border border-[var(--warning)] shadow-[0_0_15px_rgba(255,184,0,0.4)] relative z-10" onClick={handlePurchaseAccess}>
                Confirm Pay 0.05 S-USD
              </Button>
            </div>
          ) : (
            <>
              {videoUrl ? (
                <video
                  src={videoUrl}
                  controls
                  className="w-full h-full object-cover"
                  poster={video.thumbnailUrl}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                />
              ) : isLoadingVideo ? (
                <div className="w-full h-full flex items-center justify-center bg-black/50">
                  <div className="text-center">
                    <div className="animate-spin w-12 h-12 border-4 border-[var(--primary)] border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-white text-sm">Loading from Shelby...</p>
                  </div>
                </div>
              ) : (
                <>
                  <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover opacity-70" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none"></div>
                  <button
                    onClick={loadVideoFromShelby}
                    className="absolute z-10 w-20 h-20 bg-[var(--primary)] text-black rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-[0_0_30px_rgba(0,240,255,0.6)]"
                  >
                    <PlaySquare size={32} className="ml-2" />
                  </button>
                </>
              )}
            </>
          )}
        </Card>

        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-3">{video.title}</h1>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--surface-border)] pb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--secondary)] to-[var(--primary)] border-2 border-[var(--primary)]/50 shrink-0"></div>
              <div>
                <div className="text-[var(--primary)] hover:underline cursor-pointer font-bold font-mono text-sm">{video.creator}</div>
                <div className="text-gray-400 text-xs">24K Followers</div>
              </div>
              <Button size="sm" variant="glass" className="ml-2 rounded-full px-4 h-8 text-[10px] border-[var(--primary)]/50 text-white">Follow</Button>
            </div>
            
            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
               <Button size="sm" variant="glass" className="rounded-full gap-2 px-4 whitespace-nowrap">
                 <ThumbsUp size={16} className="text-white" /> <span className="text-white text-xs">14.2K</span>
               </Button>
               <Button size="sm" variant="glass" className="rounded-full gap-2 px-4 whitespace-nowrap border-[var(--warning)]/50 hover:border-[var(--warning)] hover:bg-[var(--warning)]/10" onClick={() => setShowTipModal(true)}>
                 <Award size={16} className="text-[var(--warning)]" /> <span className="text-[var(--warning)] text-xs font-bold">Tip Creator</span>
               </Button>
               <Button size="sm" variant="glass" className="rounded-full px-4 w-10 h-10 px-0 flex items-center justify-center shrink-0">
                 <Share2 size={16} className="text-white" />
               </Button>
            </div>
          </div>
        </div>

        <div className="bg-white/5 rounded-2xl p-4 text-sm text-gray-300">
          <p className="font-bold text-white mb-2">{video.views.toLocaleString()} streams • Published via Protocol</p>
          <p className="leading-relaxed">
            Experience the future of media hosting. This video is assembled in real-time from chunks stored across decentralized Shelby nodes.
            Complete with cryptographic verification and Aptos-powered monetization. High-availability and censorship resistant.
          </p>
          <div className="mt-4 flex gap-2 flex-wrap">
            <span className="px-2 py-1 bg-[var(--primary)]/10 border border-[var(--primary)]/30 text-[var(--primary)] rounded text-xs font-mono glow-text">Blob: {video.blobHash}</span>
            <span className="px-2 py-1 bg-[var(--accent)]/10 border border-[var(--accent)]/30 text-[var(--accent)] rounded text-xs font-mono">Chunks: 142</span>
          </div>
        </div>
      </div>

      {/* Sidebar Recommendations */}
      <div className="w-full lg:w-96 flex flex-col gap-4">
        {videos.slice(0, 4).map((rec) => (
          <div key={`rec-${rec.id}`} className="flex gap-3 group cursor-pointer">
            <div className="relative w-40 aspect-video rounded-lg overflow-hidden shrink-0">
              <img src={rec.thumbnailUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              <div className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] px-1 rounded font-mono">10:42</div>
            </div>
            <div className="flex flex-col py-1">
              <h4 className="text-sm font-bold text-white line-clamp-2 group-hover:text-[var(--primary)] transition-colors leading-tight">{rec.title}</h4>
              <p className="text-xs text-[var(--primary)] mt-1 font-mono">{rec.creator.slice(0,8)}...</p>
              <p className="text-xs text-gray-500 mt-2">{rec.views.toLocaleString()} streams</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tip Modal */}
      <Modal isOpen={showTipModal} onClose={() => setShowTipModal(false)} title="Support Creator">
        {tipSuccess ? (
          <motion.div initial={{ scale: 0.8, opacity: 0}} animate={{ scale: 1, opacity: 1}} className="flex flex-col items-center py-6 text-center">
            <div className="w-20 h-20 rounded-full bg-[var(--warning)]/20 flex items-center justify-center mb-4">
              <Award size={40} className="text-[var(--warning)]" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Tip Sent!</h3>
            <p className="text-gray-400">Transaction successfully mapped to creator's Aptos wallet.</p>
          </motion.div>
        ) : (
          <div className="flex flex-col gap-6">
            <p className="text-gray-300">Empower decentralized media. Select an amount to tip in ShelbyUSD directly to <span className="font-mono text-[var(--primary)]">{video.creator.slice(0,8)}...</span></p>
            <div className="grid grid-cols-2 gap-3">
              <Button className="bg-[var(--warning)]/10 text-[var(--warning)] border-[var(--warning)] hover:bg-[var(--warning)]/20" onClick={() => handleTip(0.1)}>0.1 S-USD</Button>
              <Button className="bg-[var(--warning)]/10 text-[var(--warning)] border-[var(--warning)] hover:bg-[var(--warning)]/20" onClick={() => handleTip(0.5)}>0.5 S-USD</Button>
              <Button className="bg-[var(--warning)]/10 text-[var(--warning)] border-[var(--warning)] hover:bg-[var(--warning)]/20" onClick={() => handleTip(1.0)}>1.0 S-USD</Button>
              <Button variant="glass" className="border-gray-500 text-gray-400 hover:text-white hover:border-white">Custom</Button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
}
