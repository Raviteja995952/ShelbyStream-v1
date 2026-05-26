"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { Wallet, LogOut } from "lucide-react";

export function ConnectButton() {
  const { account, connected, connect, disconnect, wallets } = useWallet();

  const handleConnect = () => {
    // Try to connect to Petra, otherwise fallback
    const petra = wallets?.find(w => w.name === "Petra");
    if (petra) {
      connect(petra.name);
    } else if (wallets && wallets.length > 0) {
      connect(wallets[0].name);
    } else {
      alert("Please install Petra Wallet");
    }
  };

  if (connected && account) {
    return (
      <button 
        onClick={disconnect}
        className="flex items-center gap-2 px-4 py-2 bg-[var(--surface)] border border-[var(--surface-border)] glass rounded-xl glow-text hover:border-[var(--error)] hover:text-[var(--error)] transition-all"
      >
        <span className="font-mono text-sm">
          {account.address.toString().slice(0, 6)}...{account.address.toString().slice(-4)}
        </span>
        <LogOut size={16} />
      </button>
    );
  }

  return (
    <button 
      onClick={handleConnect}
      className="flex items-center gap-2 px-6 py-2 bg-[var(--primary)]/10 border border-[var(--primary)] text-[var(--primary)] rounded-xl glow-box hover:bg-[var(--primary)]/20 transition-all font-bold tracking-wide"
    >
      <Wallet size={18} />
      Connect Wallet
    </button>
  );
}
