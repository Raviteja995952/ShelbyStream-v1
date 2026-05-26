"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Database, Search, Layers, Zap, ShieldCheck, Activity } from "lucide-react";
import { useFees, FEE_SCHEDULE } from "@/hooks/useFees";

const MOCK_BLOBS = [
  { hash: "0x12Fa...341B", chunks: 142, size: "224 MB", readSpeed: "840 MB/s", placement: "PG-4A", status: "live", erasure: "4+2" },
  { hash: "0x89Df...FEa2", chunks: 98, size: "154 MB", readSpeed: "720 MB/s", placement: "PG-2C", status: "live", erasure: "4+2" },
  { hash: "0x98AA...CC32", chunks: 312, size: "489 MB", readSpeed: "960 MB/s", placement: "PG-7B", status: "live", erasure: "8+4" },
  { hash: "0x9BA2...D123", chunks: 56, size: "87 MB", readSpeed: "1.1 GB/s", placement: "PG-1A", status: "live", erasure: "4+2" },
];

export default function BlobExplorer() {
  const { processFee } = useFees();
  const [unlocked, setUnlocked] = useState(false);
  const [selectedBlob, setSelectedBlob] = useState<typeof MOCK_BLOBS[0] | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [query, setQuery] = useState("");

  const handleUnlock = async () => {
    const success = await processFee(FEE_SCHEDULE.BLOB_EXPLORER, "Blob Explorer Premium Access");
    if (success) setUnlocked(true);
  };

  const handleBlobClick = (blob: typeof MOCK_BLOBS[0]) => {
    if (!unlocked) {
      handleUnlock();
      return;
    }
    setSelectedBlob(blob);
    setShowDetail(true);
  };

  const filtered = MOCK_BLOBS.filter(b =>
    query === "" || b.hash.toLowerCase().includes(query.toLowerCase()) || b.placement.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="w-full flex-1 flex flex-col gap-8 pb-10 mt-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-white glow-text mb-2">Blob <span className="text-[var(--primary)]">Explorer</span></h1>
          <p className="text-gray-400">Inspect decentralized storage blobs, chunk distribution, and Shelby RPC read metrics.</p>
        </div>
        {!unlocked && (
          <Button onClick={handleUnlock} className="whitespace-nowrap">
            <Zap size={16} className="mr-2" />
            Unlock Explorer (0.04 S-USD)
          </Button>
        )}
        {unlocked && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--success)]/10 border border-[var(--success)] text-[var(--success)] text-sm font-bold">
            <ShieldCheck size={16} /> Premium Access Active
          </div>
        )}
      </div>

      {/* Network Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Network Blobs", value: "1.24M", icon: Database, color: "var(--primary)" },
          { label: "Avg Read Speed", value: "880 MB/s", icon: Zap, color: "var(--success)" },
          { label: "Placement Groups", value: "48 Active", icon: Layers, color: "var(--accent)" },
          { label: "Uptime", value: "99.98%", icon: Activity, color: "var(--warning)" },
        ].map(stat => (
          <Card key={stat.label} className="p-4">
            <div className="flex items-center gap-2 text-gray-400 text-xs mb-2">
              <stat.icon size={14} style={{ color: stat.color }} />
              {stat.label}
            </div>
            <p className="text-xl font-black text-white font-mono">{stat.value}</p>
          </Card>
        ))}
      </div>

      {/* Search */}
      <div className="flex items-center gap-4 p-3 bg-black/40 border border-[var(--surface-border)] rounded-xl">
        <Search size={18} className="text-gray-500 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder='Search by blob hash or placement group (e.g. "PG-4A")'
          className="bg-transparent text-white border-none focus:outline-none w-full text-sm"
        />
      </div>

      {/* Blob Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--surface-border)]">
                {["Blob Hash", "Chunks", "Size", "Read Speed", "Placement Group", "Erasure Code", "Status", ""].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs text-gray-400 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((blob, i) => (
                <motion.tr
                  key={blob.hash}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-[var(--surface-border)]/50 hover:bg-white/5 transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-[var(--primary)]">{blob.hash}</td>
                  <td className="px-4 py-3 text-white font-mono">{blob.chunks}</td>
                  <td className="px-4 py-3 text-white">{blob.size}</td>
                  <td className="px-4 py-3 text-[var(--success)] font-mono font-bold">{blob.readSpeed}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 bg-[var(--accent)]/10 border border-[var(--accent)]/30 text-[var(--accent)] rounded font-mono text-xs">{blob.placement}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-gray-300 text-xs">{blob.erasure}</td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-1.5 text-[var(--success)]">
                      <span className="w-2 h-2 rounded-full bg-[var(--success)] animate-pulse"></span>
                      {blob.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Button size="sm" variant="ghost" className="text-xs h-7 px-3 border border-[var(--surface-border)] hover:border-[var(--primary)]" onClick={() => handleBlobClick(blob)}>
                      Inspect
                    </Button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Blob Detail Modal */}
      <Modal isOpen={showDetail} onClose={() => setShowDetail(false)} title="Blob Inspection Report">
        {selectedBlob && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Hash", value: selectedBlob.hash },
                { label: "Status", value: selectedBlob.status },
                { label: "Total Chunks", value: selectedBlob.chunks.toString() },
                { label: "Total Size", value: selectedBlob.size },
                { label: "Placement Group", value: selectedBlob.placement },
                { label: "Clay Erasure Code", value: selectedBlob.erasure },
                { label: "Read Speed", value: selectedBlob.readSpeed },
                { label: "Redundancy", value: "10x" },
              ].map(item => (
                <div key={item.label} className="p-3 bg-black/40 rounded-xl">
                  <p className="text-xs text-gray-400 mb-1">{item.label}</p>
                  <p className="text-sm font-bold text-white font-mono">{item.value}</p>
                </div>
              ))}
            </div>

            <div>
              <p className="text-xs text-gray-400 mb-3">Chunk Distribution Visualizer</p>
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: Math.min(selectedBlob.chunks, 60) }).map((_, i) => (
                  <div
                    key={i}
                    className="w-3 h-3 rounded-sm"
                    style={{ backgroundColor: i % 7 === 0 ? 'var(--accent)' : i % 3 === 0 ? 'var(--primary)' : '#2a2a3a', opacity: 0.7 + Math.random() * 0.3 }}
                  />
                ))}
                {selectedBlob.chunks > 60 && <span className="text-xs text-gray-500 self-center ml-1">+{selectedBlob.chunks - 60} more</span>}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
