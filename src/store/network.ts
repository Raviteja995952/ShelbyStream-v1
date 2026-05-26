/**
 * Network Telemetry Store
 * Manages realtime network metrics and events with Zustand
 */

import { create } from "zustand";
import {
  generateNetworkMetrics,
  generateNetworkEvents,
  generateNodeStatuses,
  generateRegionalMetrics,
  generateSystemHealth,
} from "@/lib/realtime/telemetry";
import type {
  NetworkMetrics,
  NetworkEvent,
  NodeStatus,
  RegionalMetrics,
  SystemHealth,
} from "@/types/network";

interface NetworkStore {
  // State
  metrics: NetworkMetrics | null;
  events: NetworkEvent[];
  nodes: NodeStatus[];
  regional: RegionalMetrics[];
  health: SystemHealth | null;
  isConnected: boolean;
  syncProgress: number;

  // Methods
  initializeMetrics: () => void;
  updateMetrics: () => void;
  addEvent: (event: NetworkEvent) => void;
  clearOldEvents: () => void;
  updateNodes: () => void;
  updateRegional: () => void;
  updateHealth: () => void;
  setConnected: (connected: boolean) => void;
  setSyncProgress: (progress: number) => void;
}

export const useNetworkStore = create<NetworkStore>((set, get) => ({
  metrics: null,
  events: [],
  nodes: [],
  regional: [],
  health: null,
  isConnected: true,
  syncProgress: 0,

  initializeMetrics: () => {
    set({
      metrics: generateNetworkMetrics(),
      events: generateNetworkEvents(),
      nodes: generateNodeStatuses(),
      regional: generateRegionalMetrics(),
      health: generateSystemHealth(),
      isConnected: true,
      syncProgress: 100,
    });
  },

  updateMetrics: () => {
    const { metrics } = get();
    const newMetrics = generateNetworkMetrics(metrics || undefined);
    const newEvents = generateNetworkEvents();

    set((state) => ({
      metrics: newMetrics,
      events: [...newEvents, ...state.events].slice(0, 20), // Keep last 20 events
    }));
  },

  addEvent: (event: NetworkEvent) => {
    set((state) => ({
      events: [event, ...state.events].slice(0, 20),
    }));
  },

  clearOldEvents: () => {
    set((state) => ({
      events: state.events.slice(0, 10),
    }));
  },

  updateNodes: () => {
    set({
      nodes: generateNodeStatuses(),
    });
  },

  updateRegional: () => {
    set({
      regional: generateRegionalMetrics(),
    });
  },

  updateHealth: () => {
    set({
      health: generateSystemHealth(),
    });
  },

  setConnected: (connected: boolean) => {
    set({
      isConnected: connected,
    });
  },

  setSyncProgress: (progress: number) => {
    set({
      syncProgress: Math.min(100, Math.max(0, progress)),
    });
  },
}));

/**
 * Start continuous telemetry updates
 */
export function startRealtimeUpdates() {
  const store = useNetworkStore.getState();
  store.initializeMetrics();

  // Update metrics every 2 seconds
  const metricsInterval = setInterval(() => {
    useNetworkStore.getState().updateMetrics();
  }, 2000);

  // Update nodes every 10 seconds
  const nodesInterval = setInterval(() => {
    useNetworkStore.getState().updateNodes();
  }, 10000);

  // Update regional metrics every 15 seconds
  const regionalInterval = setInterval(() => {
    useNetworkStore.getState().updateRegional();
  }, 15000);

  // Update health every 5 seconds
  const healthInterval = setInterval(() => {
    useNetworkStore.getState().updateHealth();
  }, 5000);

  // Sync progress animation
  let progress = 0;
  const syncInterval = setInterval(() => {
    progress += Math.random() * 5;
    if (progress > 100) progress = 100;
    useNetworkStore.getState().setSyncProgress(progress);
  }, 500);

  // Return cleanup function
  return () => {
    clearInterval(metricsInterval);
    clearInterval(nodesInterval);
    clearInterval(regionalInterval);
    clearInterval(healthInterval);
    clearInterval(syncInterval);
  };
}
