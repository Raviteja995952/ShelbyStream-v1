"use client";

import { motion } from "framer-motion";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Award, CheckCircle, Zap, Users, Play, Star, Database, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { useFees, FEE_SCHEDULE } from "@/hooks/useFees";
import { useAppStore } from "@/lib/store";

export default function ProfilePage() {
  const { account, connected } = useWallet();
  const { processFee } = useFees();
  const { userBalance, videos, incrementVideoViews } = useAppStore();
  const [verified, setVerified] = useState(false);
  const [nftMinted, setNftMinted] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showNftModal, setShowNftModal] = useState(false);
  const [checkInDone, setCheckInDone] = useState(false);
  const [streak, setStreak] = useState(7);

  const myUploads = videos.filter((video) => video.creator === account?.address?.toString());
  const leaderboard = [...videos].sort((a, b) => b.views - a.views).slice(0, 4);

  useEffect(() => {
    if (videos.length === 0) return;
    const interval = window.setInterval(() => {
      const randomVideo = videos[Math.floor(Math.random() * videos.length)];
      if (randomVideo) {
        incrementVideoViews(randomVideo.id, Math.floor(Math.random() * 40) + 10);
      }
    }, 5000);
    return () => window.clearInterval(interval);
  }, [videos.length, incrementVideoViews, videos]);

  const address = account?.address?.toString() ?? "0x0000...0000";
  const shortAddr = connected ? `${address.slice(0,6)}...${address.slice(-4)}` : "Not Connected";

  const handleVerify = async () => {
    const ok = await processFee(FEE_SCHEDULE.VERIFICATION, "Creator Verification Badge");
    if (ok) { setVerified(true); setShowVerifyModal(false); }
  };

  const handleNftMint = async () => {
    const ok = await processFee(FEE_SCHEDULE.NFT_MINT, "Creator Identity NFT Badge");
    if (ok) { setNftMinted(true); setShowNftModal(false); }
  };

  const handleCheckIn = async () => {
    if (checkInDone) return;
    const ok = await processFee(FEE_SCHEDULE.CHECK_IN, "Daily Check-In (+10 XP, Streak++)");
    if (ok) { setCheckInDone(true); setStreak(s => s + 1); }
  };

  return (
    <div className="w-full flex-1 flex flex-col gap-8 pb-10 mt-6">
      {/* Profile Header */}
      <Card glow className="p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          <div className="relative">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[var(--primary)] via-[var(--accent)] to-[var(--secondary)] flex items-center justify-center text-4xl font-black text-white shadow-[0_0_30px_rgba(0,240,255,0.4)]">
              {connected && address.length > 3 ? address.slice(2, 4).toUpperCase() : "??"}
            </div>
            {verified && (
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-[var(--primary)] rounded-full flex items-center justify-center glow-box">
                <CheckCircle size={18} className="text-[var(--background)]" />
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col gap-2 text-center md:text-left">
            <div className="flex items-center gap-3 justify-center md:justify-start flex-wrap">
              <h1 className="text-2xl font-black text-white font-mono">{shortAddr}</h1>
              {verified && <span className="px-2 py-0.5 bg-[var(--primary)]/20 border border-[var(--primary)] text-[var(--primary)] rounded text-xs font-bold glow-text">✓ VERIFIED</span>}
              {nftMinted && <span className="px-2 py-0.5 bg-[var(--accent)]/20 border border-[var(--accent)] text-[var(--accent)] rounded text-xs font-bold">NFT BADGE</span>}
            </div>
            <p className="text-gray-400 text-sm">Creator on Shelby decentralized infrastructure</p>
            <div className="flex items-center gap-4 justify-center md:justify-start mt-2 flex-wrap">
              <span className="text-sm text-gray-300"><strong className="text-white">24</strong> Following</span>
              <span className="text-sm text-gray-300"><strong className="text-white">1.2K</strong> Followers</span>
              <span className="text-sm text-[var(--warning)] font-bold font-mono">{userBalance.toFixed(2)} S-USD</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 w-full md:w-auto">
            {!verified && <Button size="sm" onClick={() => setShowVerifyModal(true)} className="whitespace-nowrap"><CheckCircle size={14} className="mr-2"/>Verify (0.15 S-USD)</Button>}
            {!nftMinted && <Button size="sm" variant="secondary" onClick={() => setShowNftModal(true)} className="whitespace-nowrap"><Award size={14} className="mr-2"/>Mint NFT (0.25 S-USD)</Button>}
            <Button size="sm" variant={checkInDone ? "ghost" : "glass"} onClick={handleCheckIn} disabled={checkInDone} className="whitespace-nowrap">
              <Zap size={14} className="mr-2 text-[var(--warning)]"/>
              {checkInDone ? "✅ Checked In" : "Daily Check-In (0.05 S-USD)"}
            </Button>
          </div>
        </div>
      </Card>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Streams", value: "3,492", icon: Play, color: "var(--primary)" },
          { label: "Creator Earnings", value: "142.5 S-USD", icon: Star, color: "var(--warning)" },
          { label: "Storage Used", value: "1.2 GB", icon: Database, color: "var(--accent)" },
          { label: "Day Streak", value: `${streak} 🔥`, icon: Trophy, color: "var(--success)" },
        ].map(s => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card glow className="p-4 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <s.icon size={14} style={{ color: s.color }} />{s.label}
              </div>
              <p className="text-xl font-black text-white font-mono">{s.value}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* My Uploads */}
      <div>
        <h2 className="text-xl font-black text-white mb-4 flex items-center gap-2"><Play className="text-[var(--primary)]"/>My Uploads</h2>
        {myUploads.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {myUploads.map((v) => (
              <Card key={v.id} glow className="flex flex-col group cursor-pointer">
                <div className="relative aspect-video overflow-hidden">
                  <img src={v.thumbnailUrl} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-2 left-2 font-mono text-[10px] text-[var(--primary)] bg-black/60 px-1.5 py-0.5 rounded">{v.blobHash.slice(0,10)}...</div>
                </div>
                <div className="p-3">
                  <p className="text-sm font-bold text-white line-clamp-1">{v.title}</p>
                  <p className="text-xs text-gray-400 mt-1">{v.views.toLocaleString()} streams</p>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-[var(--surface-border)] bg-black/30 p-6 text-sm text-gray-400">
            No uploads yet. Upload your first video on the Dashboard to see it listed here in real time.
          </div>
        )}
      </div>

      {/* Leaderboard Preview */}
      <div>
        <h2 className="text-xl font-black text-white mb-4 flex items-center gap-2"><Trophy className="text-[var(--warning)]"/>Global Leaderboard</h2>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--surface-border)]">
                  <th className="px-4 py-3 text-left text-xs text-gray-400">#</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400">Creator</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400">Streams</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400">Earnings</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400">Streak</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((video, index) => {
                  const rank = index + 1;
                  const isCurrentUser = video.creator === account?.address?.toString();
                  const streakValue = isCurrentUser ? streak : rank === 1 ? 42 : rank === 2 ? 31 : 28;
                  const earnings = `${Math.max(1, Math.floor(video.views * 0.12)).toLocaleString()} S-USD`;

                  return (
                    <tr key={video.id} className={`border-b border-[var(--surface-border)]/50 ${isCurrentUser ? 'bg-[var(--primary)]/5' : 'hover:bg-white/5'} transition-colors`}>
                      <td className="px-4 py-3 font-black text-white">
                        {rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `#${rank}`}
                      </td>
                      <td className="px-4 py-3 font-mono text-[var(--primary)] text-xs">{video.creator}</td>
                      <td className="px-4 py-3 text-white font-mono">{video.views.toLocaleString()}</td>
                      <td className="px-4 py-3 text-[var(--warning)] font-bold font-mono">{earnings}</td>
                      <td className="px-4 py-3 text-[var(--success)] font-bold">{streakValue} 🔥</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Verification Modal */}
      <Modal isOpen={showVerifyModal} onClose={() => setShowVerifyModal(false)} title="Creator Verification">
        <div className="flex flex-col gap-4">
          <div className="p-4 bg-[var(--primary)]/5 border border-[var(--primary)]/20 rounded-xl text-gray-300 text-sm leading-relaxed">
            Apply for the verified creator badge on-chain. Your wallet address will be cryptographically verified and linked to your creator profile. This costs <strong className="text-[var(--primary)]">0.15 ShelbyUSD</strong>.
          </div>
          <Button onClick={handleVerify}>Confirm & Pay 0.15 S-USD</Button>
          <Button variant="ghost" onClick={() => setShowVerifyModal(false)}>Cancel</Button>
        </div>
      </Modal>

      {/* NFT Mint Modal */}
      <Modal isOpen={showNftModal} onClose={() => setShowNftModal(false)} title="Mint Creator NFT">
        <div className="flex flex-col gap-4">
          <div className="p-4 bg-[var(--accent)]/5 border border-[var(--accent)]/20 rounded-xl flex flex-col gap-2 text-sm text-gray-300">
            <p>Mint a unique Creator Identity NFT on Aptos containing:</p>
            <ul className="list-disc list-inside space-y-1 text-gray-400">
              <li>Your creator stats snapshot</li>
              <li>Upload count & reputation level</li>
              <li>Total storage usage</li>
              <li>Unique generative artwork</li>
            </ul>
            <p className="text-[var(--accent)] font-bold mt-2">Cost: 0.25 ShelbyUSD</p>
          </div>
          <Button variant="secondary" onClick={handleNftMint}>Confirm & Mint NFT</Button>
          <Button variant="ghost" onClick={() => setShowNftModal(false)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
