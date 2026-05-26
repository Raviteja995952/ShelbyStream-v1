"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/lib/store";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { Settings, Wallet, Network, Bell, Shield, Palette } from "lucide-react";

export default function SettingsPage() {
  const { userBalance } = useAppStore();
  const { account, connected, network } = useWallet();

  return (
    <div className="w-full flex-1 flex flex-col gap-8 pb-10 mt-6 max-w-2xl">
      <div>
        <h1 className="text-4xl font-black text-white glow-text mb-2">Settings</h1>
        <p className="text-gray-400">Manage your wallet, network, and application preferences.</p>
      </div>

      <Card className="p-6 flex flex-col gap-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2"><Wallet className="text-[var(--primary)]" size={18}/>Wallet & Balance</h2>
        <div className="flex flex-col gap-3 text-sm">
          <div className="flex justify-between items-center py-3 border-b border-[var(--surface-border)]">
            <span className="text-gray-400">Status</span>
            <span className={`font-bold ${connected ? 'text-[var(--success)]' : 'text-[var(--error)]'}`}>{connected ? '✓ Connected' : '✗ Disconnected'}</span>
          </div>
          {connected && account && (
            <div className="flex justify-between items-center py-3 border-b border-[var(--surface-border)]">
              <span className="text-gray-400">Address</span>
              <span className="font-mono text-white text-xs">{account.address.toString().slice(0,10)}...{account.address.toString().slice(-6)}</span>
            </div>
          )}
          <div className="flex justify-between items-center py-3 border-b border-[var(--surface-border)]">
            <span className="text-gray-400">ShelbyUSD Balance</span>
            <span className="font-bold text-[var(--warning)] font-mono">{userBalance.toFixed(2)} S-USD</span>
          </div>
        </div>
      </Card>

      <Card className="p-6 flex flex-col gap-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2"><Network className="text-[var(--accent)]" size={18}/>Network</h2>
        <div className="flex flex-col gap-3 text-sm">
          <div className="flex justify-between items-center py-3 border-b border-[var(--surface-border)]">
            <span className="text-gray-400">Connected Network</span>
            <span className="font-mono text-white">{network?.name ?? "—"}</span>
          </div>
          <div className="flex justify-between items-center py-3 border-b border-[var(--surface-border)]">
            <span className="text-gray-400">Required Network</span>
            <span className="font-mono text-[var(--primary)]">Shelbynet</span>
          </div>
          <div className="flex justify-between items-center py-3 border-b border-[var(--surface-border)]">
            <span className="text-gray-400">Shelbynet RPC</span>
            <span className="font-mono text-xs text-gray-300 truncate max-w-[180px]">api.shelbynet.shelby.xyz/v1</span>
          </div>
        </div>
      </Card>

      <Card className="p-6 flex flex-col gap-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2"><Bell className="text-[var(--warning)]" size={18}/>Notifications</h2>
        <div className="flex flex-col gap-2">
          {["Upload confirmations", "Creator earnings alerts", "New follower notifications", "Streak reminder"].map(item => (
            <label key={item} className="flex items-center justify-between py-3 border-b border-[var(--surface-border)] cursor-pointer group">
              <span className="text-gray-300 group-hover:text-white transition-colors text-sm">{item}</span>
              <div className="relative w-10 h-5">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-10 h-5 bg-gray-700 peer-checked:bg-[var(--primary)] rounded-full transition-colors"></div>
                <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
              </div>
            </label>
          ))}
        </div>
      </Card>

      <Card className="p-6 flex flex-col gap-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2"><Palette className="text-[var(--secondary)]" size={18}/>Appearance</h2>
        <div className="flex gap-3">
          {["Cyberpunk", "Neon Blue", "Deep Purple"].map((theme, i) => (
            <button key={theme} className={`px-4 py-2 text-sm rounded-xl border transition-all ${i === 0 ? 'border-[var(--primary)] text-[var(--primary)] bg-[var(--primary)]/10' : 'border-[var(--surface-border)] text-gray-400 hover:border-gray-500 hover:text-white'}`}>
              {theme}
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-6 flex flex-col gap-4 border-[var(--error)]/30">
        <h2 className="text-lg font-bold text-white flex items-center gap-2"><Shield className="text-[var(--error)]" size={18}/>Danger Zone</h2>
        <p className="text-gray-400 text-sm">Permanently clear your local watch history and cached blob data. This cannot be undone.</p>
        <Button variant="secondary" size="sm" className="self-start">Clear Local Data</Button>
      </Card>
    </div>
  );
}
