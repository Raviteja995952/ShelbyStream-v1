/**
 * Realistic Telemetry Generator
 * Generates believable infrastructure metrics with natural variation
 */

import type {
  NetworkMetrics,
  NetworkEvent,
  NodeStatus,
  RegionalMetrics,
  SystemHealth,
} from "@/types/network";

// Event types for realtime feed
const EVENT_TEMPLATES = {
  heartbeat: [
    "RPC heartbeat confirmed",
    "Network sync active",
    "Connection pulse verified",
  ],
  sync: [
    "Explorer sync active",
    "Block sync progressing",
    "State synchronization completed",
  ],
  settlement: [
    "Settlement confirmed on Aptos",
    "Payment processed",
    "Tokens transferred",
  ],
  proof: [
    "Proof verified",
    "Verification completed",
    "Merkle proof validated",
  ],
  retrieval: [
    "Retrieval completed",
    "Data fetched successfully",
    "Blob transferred",
  ],
  replication: [
    "Blob replicated to PG-4A",
    "Replication successful",
    "Data redundancy confirmed",
  ],
  recovery: [
    "Node recovered",
    "Service restored",
    "Connection reestablished",
  ],
  error: [
    "Latency spike detected",
    "Connection timeout",
    "Verification failed",
  ],
};

// Regional data
const REGIONS = [
  "us-east",
  "us-west",
  "eu-central",
  "ap-southeast",
  "ap-northeast",
];

let metricsHistory: { latency: number[]; throughput: number[] } = {
  latency: [],
  throughput: [],
};

/**
 * Generate realistic network metrics with natural fluctuation
 */
export function generateNetworkMetrics(
  previousMetrics?: NetworkMetrics
): NetworkMetrics {
  const baseLatency = 35;
  const baseThroughput = 850;

  // Natural fluctuation with spikes
  const latencyVariation = Math.sin(Date.now() / 5000) * 10;
  const spikeChance = Math.random();
  const latencySpike = spikeChance < 0.05 ? Math.random() * 50 : 0;

  const latency = Math.max(
    20,
    Math.min(150, baseLatency + latencyVariation + latencySpike + (Math.random() - 0.5) * 15)
  );

  // Throughput fluctuation
  const throughputVariation = Math.sin(Date.now() / 4000) * 100;
  const throughputSpike = spikeChance < 0.03 ? Math.random() * 200 : 0;

  const throughput = Math.max(
    400,
    Math.min(1500, baseThroughput + throughputVariation + throughputSpike + (Math.random() - 0.5) * 100)
  );

  // Active requests with natural variation
  const baseRequests = 45;
  const requestsPerSecond = Math.max(
    10,
    Math.floor(baseRequests + Math.sin(Date.now() / 3000) * 20 + (Math.random() - 0.5) * 10)
  );

  // Connection status (mostly connected with rare degradation)
  let connectionStatus: "connected" | "connecting" | "disconnected" | "degraded" =
    "connected";
  if (Math.random() < 0.02) connectionStatus = "degraded";

  // Calculate uptime (gradually increasing, resets on disconnection)
  const uptime = previousMetrics
    ? previousMetrics.uptime + 1000
    : Math.random() * 86400000;

  const timestamp = Date.now();
  const lastBlockHeight = Math.floor(timestamp / 1000) + Math.floor(Math.random() * 5);
  const lastSyncTime = timestamp - Math.random() * 500;
  const averageResponseTime = latency * (0.7 + Math.random() * 0.3);
  const packetsPerSecond = Math.floor(requestsPerSecond * (5 + Math.random() * 3));
  const successRate = Math.max(0.95, Math.min(1, 0.985 + (Math.random() - 0.5) * 0.02));
  const errorRate = 1 - successRate;

  return {
    timestamp,
    latency: Math.round(latency),
    throughput: Math.round(throughput),
    activeRequests: requestsPerSecond,
    requestsPerSecond,
    connectionStatus,
    uptime: Math.round(uptime),
    lastBlockHeight,
    lastSyncTime,
    averageResponseTime: Math.round(averageResponseTime),
    packetsPerSecond,
    successRate,
    errorRate,
  };
}

/**
 * Generate realtime events with natural distribution
 */
export function generateNetworkEvents(): NetworkEvent[] {
  const events: NetworkEvent[] = [];
  const eventCount = Math.random() < 0.3 ? 1 : Math.random() < 0.6 ? 0 : 2;

  for (let i = 0; i < eventCount; i++) {
    const eventTypes = Object.keys(EVENT_TEMPLATES) as Array<
      keyof typeof EVENT_TEMPLATES
    >;
    const randomType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const templates = EVENT_TEMPLATES[randomType];
    const message =
      templates[Math.floor(Math.random() * templates.length)];

    const severityMap = {
      heartbeat: "info" as const,
      sync: "info" as const,
      settlement: "success" as const,
      proof: "success" as const,
      retrieval: "success" as const,
      replication: "success" as const,
      recovery: "success" as const,
      error: "warning" as const,
    };

    events.push({
      id: `${Date.now()}-${i}`,
      timestamp: Date.now() - i * 2000,
      type: randomType,
      title: message,
      message: `${message} - ${new Date().toLocaleTimeString()}`,
      severity: severityMap[randomType],
    });
  }

  return events;
}

/**
 * Generate node statuses across regions
 */
export function generateNodeStatuses(): NodeStatus[] {
  const nodes: NodeStatus[] = [];

  REGIONS.forEach((region) => {
    const nodeCount = 3 + Math.floor(Math.random() * 4);

    for (let i = 0; i < nodeCount; i++) {
      const statusRoll = Math.random();
      let status: "healthy" | "degraded" | "offline" = "healthy";
      if (statusRoll > 0.95) status = "offline";
      else if (statusRoll > 0.85) status = "degraded";

      nodes.push({
        id: `node-${region}-${i}`,
        region,
        status,
        latency: Math.random() * 100 + 20,
        uptime: Math.random() * 604800000, // up to 7 days
        throughput: Math.random() * 500 + 100,
        activeConnections: Math.floor(Math.random() * 200 + 50),
        lastHeartbeat: Date.now() - Math.random() * 5000,
      });
    }
  });

  return nodes;
}

/**
 * Generate regional metrics
 */
export function generateRegionalMetrics(): RegionalMetrics[] {
  return REGIONS.map((region) => ({
    region,
    activeNodes: Math.floor(Math.random() * 8 + 2),
    totalThroughput: Math.random() * 3000 + 500,
    averageLatency: Math.random() * 80 + 20,
    activeRetrivals: Math.floor(Math.random() * 150 + 20),
    replicationFactor: Math.floor(Math.random() * 3 + 1),
  }));
}

/**
 * Generate system health metrics
 */
export function generateSystemHealth(): SystemHealth {
  return {
    networkHealth: Math.min(1, 0.92 + Math.random() * 0.08),
    nodeAvailability: Math.min(1, 0.96 + Math.random() * 0.04),
    proofVerificationRate: Math.min(1, 0.98 + Math.random() * 0.02),
    settlementSpeed: Math.random() * 2000 + 500,
    averageLatency: Math.random() * 80 + 20,
    p99Latency: Math.random() * 200 + 100,
    errorRate: Math.random() * 0.02,
  };
}

/**
 * Format time for display
 */
export function formatTime(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  const minutes = Math.floor(ms / 60000);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h`;
}

/**
 * Format bytes for display
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

/**
 * Calculate uptime percentage
 */
export function calculateUptimePercentage(uptime: number): number {
  const oneDay = 86400000;
  return Math.min(100, (uptime / oneDay) * 100);
}
