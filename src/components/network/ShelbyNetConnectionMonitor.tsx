"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNetworkStore, startRealtimeUpdates } from "@/store/network";
import {
  formatTime,
  calculateUptimePercentage,
} from "@/lib/realtime/telemetry";
import {
  Zap,
  Activity,
  Radio,
  TrendingUp,
  Globe,
  Shield,
} from "lucide-react";

export function ShelbyNetConnectionMonitor() {
  const { metrics, events, health, isConnected, syncProgress } =
    useNetworkStore();
  const [mounted, setMounted] = useState(false);
  const [animatingMetrics, setAnimatingMetrics] = useState({
    latency: 0,
    throughput: 0,
    requests: 0,
  });

  // Initialize realtime updates on mount
  useEffect(() => {
    setMounted(true);
    const cleanup = startRealtimeUpdates();
    return cleanup;
  }, []);

  // Smoothly animate metric changes
  useEffect(() => {
    if (!metrics) return;

    const latencyTarget = metrics.latency;
    const throughputTarget = metrics.throughput;
    const requestsTarget = metrics.requestsPerSecond;

    const latencyInterval = setInterval(() => {
      setAnimatingMetrics((prev) => ({
        ...prev,
        latency: prev.latency + (latencyTarget - prev.latency) * 0.1,
      }));
    }, 50);

    const throughputInterval = setInterval(() => {
      setAnimatingMetrics((prev) => ({
        ...prev,
        throughput: prev.throughput + (throughputTarget - prev.throughput) * 0.1,
      }));
    }, 50);

    const requestsInterval = setInterval(() => {
      setAnimatingMetrics((prev) => ({
        ...prev,
        requests: prev.requests + (requestsTarget - prev.requests) * 0.1,
      }));
    }, 50);

    return () => {
      clearInterval(latencyInterval);
      clearInterval(throughputInterval);
      clearInterval(requestsInterval);
    };
  }, [metrics?.latency, metrics?.throughput, metrics?.requestsPerSecond]);

  if (!mounted || !metrics || !health)
    return <div className="w-full h-96 bg-black/50 animate-pulse rounded-2xl" />;

  const uptimePercentage = calculateUptimePercentage(metrics.uptime);
  const statusColor =
    metrics.connectionStatus === "connected"
      ? "from-emerald-500 to-cyan-500"
      : metrics.connectionStatus === "degraded"
        ? "from-yellow-500 to-orange-500"
        : "from-red-500 to-pink-500";

  const connectionStatusText =
    metrics.connectionStatus === "connected"
      ? "Connected"
      : metrics.connectionStatus === "degraded"
        ? "Degraded"
        : "Disconnected";

  return (
    <div className="w-full space-y-6">
      {/* Main Connection Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-black border border-slate-700/50 p-8"
      >
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Animated grid */}
          <div className="absolute inset-0 opacity-5">
            <svg className="w-full h-full" viewBox="0 0 400 300">
              <defs>
                <pattern
                  id="grid"
                  width="20"
                  height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 20 0 L 0 0 0 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.5"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>

          {/* Ambient glow orbs */}
          <motion.div
            animate={{
              x: [0, 30, -30, 0],
              y: [0, -30, 30, 0],
            }}
            transition={{ duration: 20, repeat: Infinity }}
            className="absolute -top-40 -right-40 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl"
          />
          <motion.div
            animate={{
              x: [0, -20, 20, 0],
              y: [0, 20, -20, 0],
            }}
            transition={{ duration: 25, repeat: Infinity }}
            className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"
          />
        </div>

        {/* Content */}
        <div className="relative z-10 space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <motion.h2
                className="text-3xl font-bold text-white flex items-center gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Globe className="w-8 h-8 text-cyan-400" />
                ShelbyNet Monitor
              </motion.h2>
              <p className="text-sm text-slate-400">
                api.shelbynet.shelby.xyz/v1
              </p>
            </div>

            {/* Status Badge */}
            <motion.div
              className={`px-4 py-2 rounded-xl bg-gradient-to-r ${statusColor} bg-opacity-20 border border-opacity-30 border-white backdrop-blur-sm`}
              animate={{
                boxShadow: [
                  "0 0 0 0 rgba(16, 185, 129, 0.3)",
                  "0 0 0 20px rgba(16, 185, 129, 0)",
                ],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="flex items-center gap-2">
                <motion.div
                  className={`w-3 h-3 rounded-full bg-gradient-to-r ${statusColor}`}
                  animate={{
                    scale: [1, 1.2, 1],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <span className="text-sm font-semibold text-white">
                  {connectionStatusText}
                </span>
              </div>
            </motion.div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Latency */}
            <MetricCard
              icon={Zap}
              label="Latency"
              value={`${Math.round(animatingMetrics.latency)}`}
              unit="ms"
              status={
                animatingMetrics.latency < 50
                  ? "good"
                  : animatingMetrics.latency < 100
                    ? "ok"
                    : "poor"
              }
              trend={Math.random() > 0.5 ? "up" : "down"}
            />

            {/* Throughput */}
            <MetricCard
              icon={TrendingUp}
              label="Throughput"
              value={`${Math.round(animatingMetrics.throughput)}`}
              unit="MB/s"
              status={
                animatingMetrics.throughput > 700
                  ? "good"
                  : animatingMetrics.throughput > 500
                    ? "ok"
                    : "poor"
              }
              trend={Math.random() > 0.5 ? "up" : "down"}
            />

            {/* Requests/sec */}
            <MetricCard
              icon={Activity}
              label="Requests/sec"
              value={`${Math.round(animatingMetrics.requests)}`}
              unit="req/s"
              status="good"
              trend={Math.random() > 0.5 ? "up" : "down"}
            />

            {/* Uptime */}
            <MetricCard
              icon={Shield}
              label="Uptime"
              value={`${uptimePercentage.toFixed(2)}`}
              unit="%"
              status="good"
              trend="stable"
            />
          </div>

          {/* Sync Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <Radio className="w-4 h-4 text-cyan-400" />
                Block Synchronization
              </label>
              <span className="text-sm font-mono text-cyan-400">
                {Math.round(syncProgress)}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-700/50 rounded-full overflow-hidden border border-slate-600/50">
              <motion.div
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                animate={{ width: `${syncProgress}%` }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
              />
            </div>
          </div>

          {/* Additional Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-slate-700/50">
            <InfoBlock
              label="Success Rate"
              value={`${(metrics.successRate * 100).toFixed(1)}%`}
            />
            <InfoBlock
              label="Avg Response"
              value={`${Math.round(metrics.averageResponseTime)}ms`}
            />
            <InfoBlock label="Block Height" value={`#${metrics.lastBlockHeight}`} />
            <InfoBlock label="Network Health" value={`${Math.round(health.networkHealth * 100)}%`} />
          </div>
        </div>
      </motion.div>

      {/* Live Event Feed */}
      <div className="rounded-2xl border border-slate-700/50 bg-gradient-to-br from-slate-900/50 to-black/50 overflow-hidden backdrop-blur">
        <div className="px-6 py-4 border-b border-slate-700/50 flex items-center gap-2">
          <motion.div
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-2 h-2 rounded-full bg-emerald-400"
          />
          <h3 className="text-sm font-semibold text-white">Live Event Stream</h3>
        </div>

        <div className="max-h-64 overflow-y-auto space-y-1 p-4">
          <AnimatePresence>
            {events.slice(0, 10).map((event, idx) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className={`px-3 py-2 rounded-lg font-mono text-xs flex items-center gap-2 ${
                  event.severity === "success"
                    ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                    : event.severity === "warning"
                      ? "bg-yellow-500/10 text-yellow-300 border border-yellow-500/20"
                      : event.severity === "error"
                        ? "bg-red-500/10 text-red-300 border border-red-500/20"
                        : "bg-blue-500/10 text-blue-300 border border-blue-500/20"
                }`}
              >
                <span className="text-slate-500">
                  [{new Date(event.timestamp).toLocaleTimeString()}]
                </span>
                <span>{event.title}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/**
 * Metric Card Component
 */
interface MetricCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  unit: string;
  status: "good" | "ok" | "poor";
  trend: "up" | "down" | "stable";
}

function MetricCard({
  icon: Icon,
  label,
  value,
  unit,
  status,
  trend,
}: MetricCardProps) {
  const statusColors = {
    good: "from-emerald-500/20 to-cyan-500/20 border-emerald-500/30",
    ok: "from-yellow-500/20 to-orange-500/20 border-yellow-500/30",
    poor: "from-red-500/20 to-pink-500/20 border-red-500/30",
  };

  const textColors = {
    good: "text-emerald-400",
    ok: "text-yellow-400",
    poor: "text-red-400",
  };

  return (
    <motion.div
      className={`px-4 py-3 rounded-xl bg-gradient-to-br ${statusColors[status]} border backdrop-blur-sm`}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="flex items-start justify-between mb-2">
        <Icon className={`w-4 h-4 ${textColors[status]}`} />
        <motion.span
          className="text-xs font-semibold text-slate-400"
          animate={{
            y: trend === "up" ? [0, -2, 0] : trend === "down" ? [0, 2, 0] : 0,
          }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          {trend === "up" ? "↑" : trend === "down" ? "↓" : "→"}
        </motion.span>
      </div>
      <div className="space-y-1">
        <p className="text-xs text-slate-400">{label}</p>
        <div className="flex items-baseline gap-1">
          <span className={`text-2xl font-bold ${textColors[status]}`}>
            {value}
          </span>
          <span className="text-xs text-slate-500">{unit}</span>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Info Block Component
 */
function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-3 py-2 rounded-lg bg-slate-700/20 border border-slate-600/30">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-sm font-mono font-semibold text-white">{value}</p>
    </div>
  );
}
