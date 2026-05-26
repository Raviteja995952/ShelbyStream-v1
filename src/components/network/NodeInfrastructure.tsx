"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { useNetwork } from "@/hooks/useNetwork";
import { Server, Signal, MapPin, TrendingUp } from "lucide-react";

export function NodeInfrastructure() {
  const { nodes, regional } = useNetwork();

  // Group nodes by region
  const nodesByRegion = useMemo(() => {
    const grouped: Record<string, typeof nodes> = {};
    nodes.forEach((node) => {
      if (!grouped[node.region]) {
        grouped[node.region] = [];
      }
      grouped[node.region].push(node);
    });
    return grouped;
  }, [nodes]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "healthy":
        return "from-emerald-500 to-cyan-500";
      case "degraded":
        return "from-yellow-500 to-orange-500";
      case "offline":
        return "from-red-500 to-pink-500";
      default:
        return "from-slate-500 to-slate-600";
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case "healthy":
        return "bg-emerald-500/10 border-emerald-500/30";
      case "degraded":
        return "bg-yellow-500/10 border-yellow-500/30";
      case "offline":
        return "bg-red-500/10 border-red-500/30";
      default:
        return "bg-slate-500/10 border-slate-500/30";
    }
  };

  return (
    <div className="space-y-6">
      {/* Regional Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
        {regional.map((region, idx) => (
          <motion.div
            key={region.region}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="px-4 py-3 rounded-lg bg-slate-700/20 border border-slate-600/30 hover:border-slate-500/50 transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-white text-sm capitalize">
                {region.region.replace("-", " ")}
              </h4>
              <motion.span
                className="text-xs font-bold text-emerald-400"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                ●
              </motion.span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Nodes</span>
                <span className="font-mono font-bold text-white">
                  {region.activeNodes}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Latency</span>
                <span className="font-mono font-bold text-white">
                  {Math.round(region.averageLatency)}ms
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Active</span>
                <span className="font-mono font-bold text-cyan-400">
                  {region.activeRetrivals}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Detailed Node List by Region */}
      <div className="space-y-4">
        {Object.entries(nodesByRegion).map(([region, regionNodes], regionIdx) => (
          <motion.div
            key={region}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: regionIdx * 0.1 }}
            className="rounded-2xl border border-slate-700/50 bg-gradient-to-br from-slate-900/50 to-black/50 overflow-hidden"
          >
            {/* Region Header */}
            <div className="px-6 py-3 border-b border-slate-700/50 bg-black/40 flex items-center justify-between">
              <h3 className="font-semibold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-400" />
                {region.toUpperCase()}
              </h3>
              <span className="text-xs text-slate-400">
                {regionNodes.length} nodes
              </span>
            </div>

            {/* Node Grid */}
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {regionNodes.map((node, nodeIdx) => (
                <motion.div
                  key={node.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    delay: regionIdx * 0.1 + nodeIdx * 0.02,
                    type: "spring",
                    stiffness: 300,
                    damping: 30,
                  }}
                  className={`px-4 py-3 rounded-lg border ${getStatusBgColor(node.status)} backdrop-blur-sm`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Server className="w-4 h-4 text-slate-400" />
                      <code className="text-xs font-mono text-slate-300">
                        {node.id}
                      </code>
                    </div>
                    <motion.div
                      className={`w-3 h-3 rounded-full bg-gradient-to-r ${getStatusColor(node.status)}`}
                      animate={{
                        scale: node.status === "healthy" ? [1, 1.3, 1] : 1,
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                      }}
                    />
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Latency</span>
                      <span className="font-mono font-bold text-white">
                        {Math.round(node.latency)}ms
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Uptime</span>
                      <span className="font-mono font-bold text-white">
                        {(node.uptime / 3600000).toFixed(1)}h
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Throughput</span>
                      <span className="font-mono font-bold text-cyan-400">
                        {Math.round(node.throughput)}MB/s
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Connections</span>
                      <span className="font-mono font-bold text-white">
                        {node.activeConnections}
                      </span>
                    </div>
                  </div>

                  {/* Mini Status Bar */}
                  <div className="mt-3 h-1 rounded-full bg-slate-600/30 overflow-hidden">
                    <motion.div
                      className={`h-full bg-gradient-to-r ${getStatusColor(node.status)}`}
                      animate={{
                        width: [
                          node.status === "healthy"
                            ? "100%"
                            : node.status === "degraded"
                              ? "60%"
                              : "20%",
                        ],
                      }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
