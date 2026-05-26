"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Database, Copy, CheckCircle, Zap } from "lucide-react";

// Mock blob data
const MOCK_BLOBS = [
  {
    id: "blob-1701234567",
    name: "4k-stream-episode-7",
    size: 2400000000,
    chunkCount: 48,
    replicationStatus: 95,
    lastAccessed: Date.now() - 120000,
    proofStatus: "verified" as const,
    region: "us-east",
    readCount: 1250,
  },
  {
    id: "blob-1701234568",
    name: "archive-dataset-q4",
    size: 5200000000,
    chunkCount: 104,
    replicationStatus: 100,
    lastAccessed: Date.now() - 300000,
    proofStatus: "verified" as const,
    region: "eu-central",
    readCount: 3420,
  },
  {
    id: "blob-1701234569",
    name: "research-model-v2-weights",
    size: 8900000000,
    chunkCount: 178,
    replicationStatus: 87,
    lastAccessed: Date.now() - 600000,
    proofStatus: "pending" as const,
    region: "ap-northeast",
    readCount: 421,
  },
  {
    id: "blob-1701234570",
    name: "user-backup-batch-march",
    size: 1200000000,
    chunkCount: 24,
    replicationStatus: 100,
    lastAccessed: Date.now() - 45000,
    proofStatus: "verified" as const,
    region: "us-west",
    readCount: 89,
  },
];

export function BlobExplorer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBlob, setSelectedBlob] = useState<(typeof MOCK_BLOBS)[0] | null>(
    null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredBlobs = useMemo(() => {
    return MOCK_BLOBS.filter(
      (blob) =>
        blob.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blob.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatBytes = (bytes: number) => {
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    if (bytes === 0) return "0 B";
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return (bytes / Math.pow(1024, i)).toFixed(2) + " " + sizes[i];
  };

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
        <input
          type="text"
          placeholder="Search blobs by name or ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-800/50 border border-slate-700/50 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:bg-slate-800/80 transition-all"
        />
      </div>

      {/* Blob Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredBlobs.map((blob, idx) => (
            <motion.div
              key={blob.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => setSelectedBlob(blob)}
              className="group cursor-pointer"
            >
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="px-5 py-4 rounded-xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 hover:border-cyan-500/30 transition-colors"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 group-hover:border-cyan-500/50 transition-colors">
                      <Database className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-white truncate text-sm">
                        {blob.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono mt-1 truncate">
                        {blob.id}
                      </p>
                    </div>
                  </div>

                  {/* Proof Status Badge */}
                  <motion.div
                    className={`px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${
                      blob.proofStatus === "verified"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : blob.proofStatus === "pending"
                          ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                          : "bg-red-500/10 text-red-400 border border-red-500/20"
                    }`}
                    animate={{
                      scale:
                        blob.proofStatus === "verified"
                          ? [1, 1.05, 1]
                          : [1, 1.02, 1],
                    }}
                    transition={{
                      duration: blob.proofStatus === "verified" ? 2 : 3,
                      repeat: Infinity,
                    }}
                  >
                    {blob.proofStatus === "verified" && (
                      <CheckCircle className="w-3 h-3" />
                    )}
                    {blob.proofStatus === "pending" && (
                      <Zap className="w-3 h-3" />
                    )}
                    {blob.proofStatus}
                  </motion.div>
                </div>

                {/* Replication Progress */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-400">Replication</span>
                    <span className="text-xs font-mono font-bold text-cyan-400">
                      {blob.replicationStatus}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-700/50 overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                      animate={{ width: `${blob.replicationStatus}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="px-2 py-1.5 rounded-lg bg-slate-700/20 border border-slate-600/20">
                    <p className="text-xs text-slate-500">Size</p>
                    <p className="text-sm font-mono font-bold text-white">
                      {formatBytes(blob.size)}
                    </p>
                  </div>
                  <div className="px-2 py-1.5 rounded-lg bg-slate-700/20 border border-slate-600/20">
                    <p className="text-xs text-slate-500">Chunks</p>
                    <p className="text-sm font-mono font-bold text-white">
                      {blob.chunkCount}
                    </p>
                  </div>
                  <div className="px-2 py-1.5 rounded-lg bg-slate-700/20 border border-slate-600/20">
                    <p className="text-xs text-slate-500">Reads</p>
                    <p className="text-sm font-mono font-bold text-white">
                      {blob.readCount}
                    </p>
                  </div>
                  <div className="px-2 py-1.5 rounded-lg bg-slate-700/20 border border-slate-600/20">
                    <p className="text-xs text-slate-500">Accessed</p>
                    <p className="text-sm font-mono font-bold text-white">
                      {formatTime(blob.lastAccessed)}
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Selected Blob Detail View */}
      <AnimatePresence>
        {selectedBlob && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="p-6 rounded-2xl border border-slate-700/50 bg-gradient-to-br from-slate-900/80 to-black/80 backdrop-blur-sm"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {selectedBlob.name}
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  {selectedBlob.region.toUpperCase()} Region
                </p>
              </div>
              <button
                onClick={() => setSelectedBlob(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Blob ID */}
              <div className="col-span-full">
                <label className="text-sm font-medium text-slate-300 mb-2 block">
                  Blob ID
                </label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-200 font-mono text-sm truncate">
                    {selectedBlob.id}
                  </code>
                  <button
                    onClick={() =>
                      copyToClipboard(selectedBlob.id, selectedBlob.id)
                    }
                    className="px-3 py-2 rounded-lg bg-slate-700/30 hover:bg-slate-700/50 border border-slate-600/50 text-white transition-colors"
                  >
                    {copiedId === selectedBlob.id ? (
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Detailed Stats */}
              <div className="space-y-3">
                <StatItem label="Size" value={formatBytes(selectedBlob.size)} />
                <StatItem label="Chunks" value={`${selectedBlob.chunkCount}`} />
                <StatItem label="Reads" value={`${selectedBlob.readCount}`} />
              </div>

              <div className="space-y-3">
                <StatItem
                  label="Replication"
                  value={`${selectedBlob.replicationStatus}%`}
                />
                <StatItem
                  label="Last Accessed"
                  value={formatTime(selectedBlob.lastAccessed)}
                />
                <StatItem
                  label="Proof Status"
                  value={selectedBlob.proofStatus}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Stat Item Component
 */
function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400 mb-1">{label}</p>
      <p className="text-sm font-mono font-bold text-white bg-slate-800/30 border border-slate-700/50 rounded-lg px-3 py-2">
        {value}
      </p>
    </div>
  );
}
