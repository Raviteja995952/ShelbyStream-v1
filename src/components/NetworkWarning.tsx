"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { AlertCircle, RefreshCw } from "lucide-react";

// Shelbynet is identified by its network name as reported by the wallet.
// The wallet displays "Shelbynet" with api endpoint api.shelbynet.shelby.xyz/v1
const SHELBYNET_NAMES = ["shelbynet", "shelby", "shelby-net", "shelbynet testnet", "custom"];

export function NetworkWarning() {
  const { connected, network } = useWallet();
  const { isNetworkValid, setNetworkValid } = useAppStore();

  useEffect(() => {
    if (!connected) {
      setNetworkValid(false);
      return;
    }
    // Check network name (case-insensitive) against known identifiers
    const netName = network?.name?.toLowerCase() ?? "";
    const isValid = SHELBYNET_NAMES.some(n => netName.includes(n));
    setNetworkValid(isValid);
  }, [connected, network, setNetworkValid]);

  if (!connected) return null;
  if (isNetworkValid) return null;

  return (
    <div className="w-full bg-[var(--error)]/90 backdrop-blur-sm text-white py-3 px-4 flex items-center justify-center gap-3 z-50 relative">
      <AlertCircle size={20} className="shrink-0" />
      <span className="font-bold tracking-wide text-sm md:text-base">
        Please switch to <strong>Shelbynet</strong> to continue. Current network:{" "}
        <span className="font-mono">{network?.name ?? "unknown"}</span>
      </span>
      <button
        onClick={() => window.open("https://docs.shelby.xyz", "_blank")}
        className="flex items-center gap-1.5 px-3 py-1 bg-white/20 hover:bg-white/30 rounded-md text-xs font-bold transition-colors ml-2 whitespace-nowrap"
      >
        <RefreshCw size={12} /> Switch Network
      </button>
    </div>
  );
}
