/**
 * Network and Infrastructure Types
 * Defines the shape of realtime telemetry data
 */

export interface NetworkMetrics {
  timestamp: number;
  latency: number;
  throughput: number;
  activeRequests: number;
  requestsPerSecond: number;
  connectionStatus: "connected" | "connecting" | "disconnected" | "degraded";
  uptime: number;
  lastBlockHeight: number;
  lastSyncTime: number;
  averageResponseTime: number;
  packetsPerSecond: number;
  successRate: number;
  errorRate: number;
}

export interface NetworkEvent {
  id: string;
  timestamp: number;
  type:
    | "heartbeat"
    | "sync"
    | "settlement"
    | "proof"
    | "retrieval"
    | "replication"
    | "error"
    | "recovery";
  title: string;
  message: string;
  severity: "info" | "success" | "warning" | "error";
}

export interface NodeStatus {
  id: string;
  region: string;
  status: "healthy" | "degraded" | "offline";
  latency: number;
  uptime: number;
  throughput: number;
  activeConnections: number;
  lastHeartbeat: number;
}

export interface RegionalMetrics {
  region: string;
  activeNodes: number;
  totalThroughput: number;
  averageLatency: number;
  activeRetrivals: number;
  replicationFactor: number;
}

export interface BlobMetrics {
  id: string;
  name: string;
  size: number;
  placementGroupId: string;
  erasureCoding: string;
  chunkCount: number;
  replicationStatus: number;
  retrievalSpeed: number;
  lastRetrieved: number;
  proofStatus: "verified" | "pending" | "failed";
  readCount: number;
}

export interface ProofVerification {
  id: string;
  blobId: string;
  timestamp: number;
  status: "verified" | "pending" | "failed";
  merkleRoot: string;
  confirmations: number;
  settlementTxn?: string;
}

export interface CreatorMetrics {
  earnings: number;
  totalRetrievals: number;
  activeStreams: number;
  storageUsage: number;
  bandwidthEarnings: number;
  settlementBalance: number;
  pendingPayouts: number;
}

export interface SystemHealth {
  networkHealth: number;
  nodeAvailability: number;
  proofVerificationRate: number;
  settlementSpeed: number;
  averageLatency: number;
  p99Latency: number;
  errorRate: number;
}

export interface RealtimeUpdate {
  metrics: NetworkMetrics;
  events: NetworkEvent[];
  nodes: NodeStatus[];
  regional: RegionalMetrics[];
  health: SystemHealth;
}
