"use client";

import React from "react";
import { motion } from "framer-motion";
import { useNetwork } from "@/hooks/useNetwork";
import {
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Activity,
  Zap,
  Shield,
  Gauge,
  Globe,
} from "lucide-react";

export function TelemetryDashboard() {
  const { metrics, health } = useNetwork();

  if (!metrics || !health) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="h-40 rounded-xl bg-slate-800/50 animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={Zap}
          title="Network Latency"
          value={`${Math.round(metrics.latency)}`}
          unit="ms"
          status={
            metrics.latency < 50
              ? "good"
              : metrics.latency < 100
                ? "ok"
                : "poor"
          }
          description="RPC response time"
        />

        <MetricCard
          icon={TrendingUp}
          title="Throughput"
          value={`${Math.round(metrics.throughput)}`}
          unit="MB/s"
          status={metrics.throughput > 700 ? "good" : "ok"}
          description="Network bandwidth"
        />

        <MetricCard
          icon={Activity}
          title="Active Requests"
          value={`${metrics.activeRequests}`}
          unit="req/s"
          status="good"
          description="Requests per second"
        />

        <MetricCard
          icon={Shield}
          title="Success Rate"
          value={`${(metrics.successRate * 100).toFixed(1)}`}
          unit="%"
          status={metrics.successRate > 0.99 ? "good" : "ok"}
          description="Transaction success"
        />
      </div>

      {/* System Health Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Network Health */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-6 py-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              Network Health
            </h3>
            <span className="text-xs font-mono text-slate-400">
              {(health.networkHealth * 100).toFixed(1)}%
            </span>
          </div>
          <ProgressBar
            percentage={health.networkHealth * 100}
            color="from-emerald-500 to-cyan-500"
          />
          <p className="text-xs text-slate-400 mt-2">
            Overall infrastructure status
          </p>
        </motion.div>

        {/* Node Availability */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="px-6 py-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-blue-400" />
              Node Availability
            </h3>
            <span className="text-xs font-mono text-slate-400">
              {(health.nodeAvailability * 100).toFixed(1)}%
            </span>
          </div>
          <ProgressBar
            percentage={health.nodeAvailability * 100}
            color="from-blue-500 to-purple-500"
          />
          <p className="text-xs text-slate-400 mt-2">
            Active nodes in network
          </p>
        </motion.div>

        {/* Proof Verification */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="px-6 py-4 rounded-xl bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-yellow-400" />
              Proof Verification
            </h3>
            <span className="text-xs font-mono text-slate-400">
              {(health.proofVerificationRate * 100).toFixed(1)}%
            </span>
          </div>
          <ProgressBar
            percentage={health.proofVerificationRate * 100}
            color="from-yellow-500 to-orange-500"
          />
          <p className="text-xs text-slate-400 mt-2">
            Cryptographic proof success
          </p>
        </motion.div>

        {/* Settlement Speed */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="px-6 py-4 rounded-xl bg-gradient-to-br from-pink-500/10 to-red-500/10 border border-pink-500/20 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-pink-400" />
              Settlement Speed
            </h3>
            <span className="text-xs font-mono text-slate-400">
              {Math.round(health.settlementSpeed)}ms
            </span>
          </div>
          <ProgressBar
            percentage={Math.min(100, (health.settlementSpeed / 5000) * 100)}
            color="from-pink-500 to-red-500"
          />
          <p className="text-xs text-slate-400 mt-2">
            Average settlement time
          </p>
        </motion.div>
      </div>

      {/* Advanced Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatBox
          label="P99 Latency"
          value={`${Math.round(health.p99Latency)}`}
          unit="ms"
          icon={Gauge}
        />
        <StatBox
          label="Error Rate"
          value={`${(health.errorRate * 100).toFixed(3)}`}
          unit="%"
          icon={AlertCircle}
        />
        <StatBox
          label="Avg Response"
          value={`${Math.round(metrics.averageResponseTime)}`}
          unit="ms"
          icon={Activity}
        />
      </div>
    </div>
  );
}

/**
 * Metric Card Component
 */
interface MetricCardProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  value: string;
  unit: string;
  status: "good" | "ok" | "poor";
  description: string;
}

function MetricCard({
  icon: Icon,
  title,
  value,
  unit,
  status,
  description,
}: MetricCardProps) {
  const colors = {
    good: {
      bg: "from-emerald-500/10 to-cyan-500/10",
      border: "border-emerald-500/20",
      icon: "text-emerald-400",
      text: "text-emerald-300",
    },
    ok: {
      bg: "from-yellow-500/10 to-orange-500/10",
      border: "border-yellow-500/20",
      icon: "text-yellow-400",
      text: "text-yellow-300",
    },
    poor: {
      bg: "from-red-500/10 to-pink-500/10",
      border: "border-red-500/20",
      icon: "text-red-400",
      text: "text-red-300",
    },
  };

  const color = colors[status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`px-5 py-4 rounded-xl bg-gradient-to-br ${color.bg} border ${color.border} backdrop-blur-sm`}
    >
      <div className="flex items-start justify-between mb-3">
        <Icon className={`w-5 h-5 ${color.icon}`} />
        <span className={`text-xs font-semibold ${color.text}`}>
          ● {status.toUpperCase()}
        </span>
      </div>

      <div className="mb-2">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white">{value}</span>
          <span className="text-xs text-slate-400">{unit}</span>
        </div>
      </div>

      <p className="text-xs text-slate-400">{title}</p>
      <p className="text-xs text-slate-500 mt-1">{description}</p>
    </motion.div>
  );
}

/**
 * Progress Bar Component
 */
function ProgressBar({
  percentage,
  color,
}: {
  percentage: number;
  color: string;
}) {
  return (
    <div className="w-full h-2 rounded-full bg-slate-700/50 overflow-hidden border border-slate-600/30">
      <motion.div
        className={`h-full bg-gradient-to-r ${color}`}
        animate={{ width: `${percentage}%` }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
      />
    </div>
  );
}

/**
 * Stat Box Component
 */
function StatBox({
  label,
  value,
  unit,
  icon: Icon,
}: {
  label: string;
  value: string;
  unit: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="px-4 py-3 rounded-lg bg-slate-800/30 border border-slate-700/50 hover:border-slate-600/50 transition-colors"
    >
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-slate-400">{label}</p>
        <Icon className="w-4 h-4 text-slate-500" />
      </div>
      <p className="text-lg font-bold text-white">
        {value}
        <span className="text-sm text-slate-400 ml-1">{unit}</span>
      </p>
    </motion.div>
  );
}
