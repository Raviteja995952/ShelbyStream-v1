"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNetwork } from "@/hooks/useNetwork";
import {
  Activity,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Radio,
  Zap,
  Lock,
  RefreshCw,
} from "lucide-react";

// Map event types to icons
const EVENT_ICONS = {
  heartbeat: Radio,
  sync: RefreshCw,
  settlement: CheckCircle,
  proof: Lock,
  retrieval: TrendingUp,
  replication: Activity,
  recovery: Activity,
  error: AlertCircle,
};

export function LiveEventStream() {
  const { events } = useNetwork();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new events arrive
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop =
        scrollContainerRef.current.scrollHeight;
    }
  }, [events]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "success":
        return "from-emerald-500 to-teal-500";
      case "warning":
        return "from-yellow-500 to-orange-500";
      case "error":
        return "from-red-500 to-pink-500";
      default:
        return "from-blue-500 to-cyan-500";
    }
  };

  const getSeverityBgColor = (severity: string) => {
    switch (severity) {
      case "success":
        return "bg-emerald-500/10 border-emerald-500/20 text-emerald-300";
      case "warning":
        return "bg-yellow-500/10 border-yellow-500/20 text-yellow-300";
      case "error":
        return "bg-red-500/10 border-red-500/20 text-red-300";
      default:
        return "bg-blue-500/10 border-blue-500/20 text-blue-300";
    }
  };

  return (
    <div className="flex flex-col h-full rounded-2xl border border-slate-700/50 bg-gradient-to-br from-slate-900/50 to-black/50 overflow-hidden backdrop-blur">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-700/50 bg-black/40 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-3 h-3 rounded-full bg-emerald-400"
            />
            Live Event Stream
          </h2>
          <span className="text-xs font-mono text-slate-400">
            {events.length} events
          </span>
        </div>
      </div>

      {/* Events Container */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto space-y-2 p-4"
      >
        <AnimatePresence mode="popLayout">
          {events.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center h-32 text-slate-400 text-sm"
            >
              Waiting for events...
            </motion.div>
          ) : (
            events.map((event, idx) => {
              const IconComponent = EVENT_ICONS[event.type] || Activity;
              return (
                <motion.div
                  key={event.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 30,
                  }}
                  className={`group px-4 py-3 rounded-lg border backdrop-blur-sm flex items-start gap-3 hover:bg-slate-700/20 transition-colors ${getSeverityBgColor(event.severity)}`}
                >
                  {/* Event Icon */}
                  <div className="flex-shrink-0 mt-0.5">
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.05 }}
                    >
                      <IconComponent className="w-4 h-4" />
                    </motion.div>
                  </div>

                  {/* Event Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="text-sm font-semibold leading-tight">
                          {event.title}
                        </p>
                        <p className="text-xs mt-1 opacity-75">
                          {event.message}
                        </p>
                      </div>

                      {/* Timestamp */}
                      <div className="flex-shrink-0 text-right">
                        <p className="text-xs font-mono opacity-60 whitespace-nowrap">
                          {new Date(event.timestamp).toLocaleTimeString(
                            "en-US",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            }
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Event Type Badge */}
                    <div className="mt-2 inline-block">
                      <span
                        className={`text-xs font-mono px-2 py-1 rounded-full bg-white/10 border border-white/20`}
                      >
                        {event.type}
                      </span>
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <div className="flex-shrink-0">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 25,
                      }}
                      className={`w-2 h-2 rounded-full bg-gradient-to-r ${getSeverityColor(event.severity)}`}
                    />
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Footer Stats */}
      <div className="px-6 py-3 border-t border-slate-700/50 bg-black/40 text-xs text-slate-500 flex items-center justify-between">
        <span>Auto-scrolling enabled</span>
        <span>{events.length} total events</span>
      </div>
    </div>
  );
}
