"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Search, Filter, Zap, Globe, Server } from "lucide-react";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import { ShelbyNetConnectionMonitor } from "@/components/network/ShelbyNetConnectionMonitor";
import { TelemetryDashboard } from "@/components/network/TelemetryDashboard";
import { NodeInfrastructure } from "@/components/network/NodeInfrastructure";
import { LiveEventStream } from "@/components/network/LiveEventStream";
import { BlobExplorer } from "@/components/explorer/BlobExplorer";
import { startRealtimeUpdates } from "@/store/network";

export default function Explore() {
  const videos = useAppStore((state) => state.videos);
  const [activeTab, setActiveTab] = useState<"videos" | "infrastructure">("videos");

  // Initialize realtime updates on mount
  useEffect(() => {
    const cleanup = startRealtimeUpdates();
    return cleanup;
  }, []);

  return (
    <div className="w-full flex-1 flex flex-col gap-8 pb-10 mt-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-white glow-text mb-2">
            Explore <span className="text-[var(--primary)]">Ecosystem</span>
          </h1>
          <p className="text-gray-400">
            Discover decentralized media and monitor infrastructure across
            Shelby's globally distributed network.
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-[var(--surface-border)] pb-4">
        <button
          onClick={() => setActiveTab("videos")}
          className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === "videos"
              ? "glass border-[var(--primary)] text-[var(--primary)] glow-box"
              : "bg-white/5 border border-transparent text-gray-300 hover:text-white"
          }`}
        >
          Videos & Media
        </button>
        <button
          onClick={() => setActiveTab("infrastructure")}
          className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === "infrastructure"
              ? "glass border-[var(--primary)] text-[var(--primary)] glow-box"
              : "bg-white/5 border border-transparent text-gray-300 hover:text-white"
          }`}
        >
          <Globe size={16} />
          Infrastructure Monitor
        </button>
      </div>

      {/* Video Discovery Tab */}
      {activeTab === "videos" && (
        <div className="space-y-6">
          <div className="flex items-center gap-4 bg-black/40 border border-[var(--surface-border)] rounded-full px-4 py-3 w-full text-gray-300">
            <Search size={18} className="text-gray-500" />
            <input
              type="text"
              placeholder="Search blob hashes, creators or titles..."
              className="bg-transparent border-none focus:outline-none w-full text-sm"
            />
            <Filter size={18} className="text-[var(--primary)] cursor-pointer" />
          </div>

          <div className="flex items-center gap-4 border-b border-[var(--surface-border)] pb-4 overflow-x-auto no-scrollbar">
            <button className="px-4 py-2 rounded-full glass border-[var(--primary)] text-[var(--primary)] text-sm font-bold whitespace-nowrap glow-box">
              Trending
            </button>
            <button className="px-4 py-2 rounded-full bg-white/5 border border-transparent text-gray-300 hover:text-white text-sm whitespace-nowrap transition-colors">
              Newly Minted
            </button>
            <button className="px-4 py-2 rounded-full bg-white/5 border border-transparent text-gray-300 hover:text-white text-sm whitespace-nowrap flex items-center gap-2 transition-colors">
              <Zap size={14} />
              AI Recommendations
            </button>
            <button className="px-4 py-2 rounded-full bg-white/5 border border-transparent text-gray-300 hover:text-white text-sm whitespace-nowrap transition-colors">
              Premium Gated
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videos.map((video, idx) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Link href={`/watch/${video.id}`}>
                  <Card glow className="flex flex-col h-full group">
                    <div className="relative aspect-video overflow-hidden">
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                      <div className="absolute top-3 right-3">
                        <span className="px-2 py-1 glass border-none text-white text-[10px] font-mono rounded backdrop-blur-md flex items-center gap-1 shadow-md">
                          <Zap size={10} className="text-[var(--primary)]" />
                          14.2 ms
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 flex items-center gap-2 flex-wrap">
                        {video.isPremium && (
                          <span className="px-2 py-0.5 bg-[var(--warning)] text-black text-[10px] font-black tracking-wider rounded">
                            PREMIUM
                          </span>
                        )}
                        <span className="px-2 py-0.5 bg-black/60 text-[var(--primary)] text-[10px] font-mono rounded backdrop-blur-md">
                          {video.blobHash.slice(0, 10)}...
                        </span>
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="text-sm md:text-base font-bold text-white mb-3 line-clamp-2 leading-tight">
                        {video.title}
                      </h3>
                      <div className="mt-auto flex flex-col gap-1">
                        <div className="text-xs text-[var(--primary)] font-mono hover:underline">
                          {video.creator}
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
                          <span>{video.views.toLocaleString()} streams</span>
                          <span>2 days ago</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Infrastructure Tab */}
      {activeTab === "infrastructure" && (
        <div className="space-y-8">
          {/* Network Status */}
          <section className="space-y-2">
            <motion.h2
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xl font-bold text-white flex items-center gap-2"
            >
              <Zap className="w-5 h-5 text-cyan-400" />
              Network Status
            </motion.h2>
            <ShelbyNetConnectionMonitor />
          </section>

          {/* Telemetry */}
          <section className="space-y-2">
            <motion.h2
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl font-bold text-white flex items-center gap-2"
            >
              System Telemetry
            </motion.h2>
            <TelemetryDashboard />
          </section>

          {/* Node Infrastructure */}
          <section className="space-y-2">
            <motion.h2
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              className="text-xl font-bold text-white flex items-center gap-2"
            >
              <Server className="w-5 h-5 text-blue-400" />
              Node Infrastructure
            </motion.h2>
            <NodeInfrastructure />
          </section>

          {/* Blobs & Events */}
          <section className="space-y-2">
            <motion.h2
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl font-bold text-white flex items-center gap-2"
            >
              <Globe className="w-5 h-5 text-purple-400" />
              Data & Events
            </motion.h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="lg:col-span-2"
              >
                <div className="rounded-2xl border border-[var(--surface-border)] bg-black/40 p-6">
                  <BlobExplorer />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="lg:col-span-1"
              >
                <div className="h-full">
                  <LiveEventStream />
                </div>
              </motion.div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
