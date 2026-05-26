"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PlaySquare, Database, Zap, Shield, TrendingUp, Layers } from "lucide-react";
import Link from "next/link";
import { useAppStore } from "@/lib/store";

export default function Home() {
  const videos = useAppStore((state) => state.videos);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="w-full flex-1 flex flex-col gap-24 pb-20">
      
      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex flex-col items-center justify-center text-center pt-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl flex flex-col items-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border-[var(--primary)]/30 text-[var(--primary)] text-sm font-mono mb-8 animate-pulse">
            <Zap size={16} />
            <span>Powered by Shelbynet · api.shelbynet.shelby.xyz/v1</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6 text-white leading-tight">
            Decentralized Streaming <br/>
            <span className="text-[var(--primary)] glow-text">Powered by Shelby</span>
          </h1>
          
          <p className="text-xl text-gray-400 mb-10 max-w-2xl">
            Upload, stream, and monetize media directly from Shelby's scalable decentralized blob storage. Lightning fast reads, Aptos smart contract economy on <strong className="text-white">Shelbynet</strong> — zero central servers.
          </p>
          
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/explore">
              <Button size="lg" className="h-14 px-8 text-lg">
                <PlaySquare size={20} className="mr-2" />
                Start Streaming
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="glass" size="lg">
                For Creators
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Architecture Showcase */}
      <section className="w-full">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-black text-white glow-text mb-4">Shelby Architecture</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">Discover how our decentralized blob storage infrastructure achieves real-time streaming performance.</p>
        </div>
        
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <motion.div variants={itemVariants}>
            <Card glow className="p-6 h-full">
              <div className="w-12 h-12 bg-[var(--primary)]/20 rounded-xl flex items-center justify-center mb-6 text-[var(--primary)]">
                <Layers size={24} />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Clay Erasure Coding</h3>
              <p className="text-gray-400">Advanced 10x redundancy fragmenting ensures your media is always accessible, distributing chunks across optimal network nodes.</p>
            </Card>
          </motion.div>
          
          <motion.div variants={itemVariants}>
            <Card glow className="p-6 h-full">
              <div className="w-12 h-12 bg-[var(--accent)]/20 rounded-xl flex items-center justify-center mb-6 text-[var(--accent)]">
                <Database size={24} />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Placement Groups</h3>
              <p className="text-gray-400">Intelligent node selection minimizes latency, providing CDN-like speeds without relying on centralized datacenters.</p>
            </Card>
          </motion.div>
          
          <motion.div variants={itemVariants}>
            <Card glow className="p-6 h-full">
              <div className="w-12 h-12 bg-[var(--success)]/20 rounded-xl flex items-center justify-center mb-6 text-[var(--success)]">
                <Shield size={24} />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Crypto-Economic Proofs</h3>
              <p className="text-gray-400">Verifiable storage guarantees powered by Aptos. Creators maintain cryptographic ownership and trackable content monetization.</p>
            </Card>
          </motion.div>
        </motion.div>
      </section>

      {/* Trending Videos */}
      <section className="w-full">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-black text-white flex items-center gap-3">
            <TrendingUp className="text-[var(--primary)]" /> 
            Trending <span className="glow-text text-[var(--primary)]">Blobs</span>
          </h2>
          <Link href="/explore" className="text-[var(--primary)] hover:underline font-medium font-mono text-sm">
            View All RPC nodes -&gt;
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {videos.map((video) => (
            <Card key={video.id} glow className="flex flex-col group cursor-pointer">
              <div className="relative aspect-video overflow-hidden">
                <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                <div className="absolute bottom-3 left-3 flex items-center gap-2">
                   {video.isPremium && (
                     <span className="px-2 py-0.5 bg-[var(--warning)] text-black text-[10px] font-black tracking-wider rounded">PREMIUM</span>
                   )}
                   <span className="px-2 py-0.5 glass border-none bg-black/40 text-white text-[10px] font-mono rounded backdrop-blur-md">
                     {video.blobHash.slice(0,10)}...
                   </span>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="text-sm md:text-base font-bold text-white mb-2 line-clamp-2">{video.title}</h3>
                <div className="mt-auto flex items-center justify-between text-xs text-gray-400">
                  <span>{video.views.toLocaleString()} streams</span>
                  <span className="font-mono">{video.creator.slice(0, 8)}...</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

    </div>
  );
}
