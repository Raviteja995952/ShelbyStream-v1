/**
 * useNetwork Hook
 * Provides convenient access to realtime network telemetry
 */

import { useEffect, useCallback } from "react";
import { useNetworkStore } from "@/store/network";

export function useNetwork() {
  const store = useNetworkStore();

  return {
    // Current metrics
    metrics: store.metrics,
    events: store.events,
    nodes: store.nodes,
    regional: store.regional,
    health: store.health,
    isConnected: store.isConnected,
    syncProgress: store.syncProgress,

    // Actions
    addEvent: store.addEvent,
    setConnected: store.setConnected,
    setSyncProgress: store.setSyncProgress,
  };
}

/**
 * useLatestEvent Hook
 * Get the most recent network event
 */
export function useLatestEvent() {
  const { events } = useNetworkStore();
  return events.length > 0 ? events[0] : null;
}

/**
 * useNetworkHealth Hook
 * Get overall network health percentage (0-100)
 */
export function useNetworkHealth() {
  const { health } = useNetworkStore();
  if (!health) return 0;
  
  return Math.round(
    (health.networkHealth * 50 +
      health.nodeAvailability * 30 +
      health.proofVerificationRate * 20) *
      100
  );
}
