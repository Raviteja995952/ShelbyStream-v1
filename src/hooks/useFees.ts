import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useAppStore } from "@/lib/store";

export const FEE_SCHEDULE = {
  UPLOAD: 0.2,
  PREMIUM_PUBLISH: 0.1,
  STREAM_ACCESS: 0.05,
  CHECK_IN: 0.05,
  PLAYLIST: 0.03,
  AI_SUMMARY: 0.02,
  AI_THUMBNAIL: 0.03,
  AI_TRANSCRIPT: 0.05,
  AI_BOOST: 0.01,
  BLOB_EXPLORER: 0.04,
  VERIFICATION: 0.15,
  NFT_MINT: 0.25,
  LIVE_STREAM: 0.3,
  PROMOTION: 0.2,
} as const;

export function useFees() {
  const { connected, account, signMessage } = useWallet();
  const { isNetworkValid, userBalance, deductBalance } = useAppStore();

  const processFee = async (feeAmount: number, description: string): Promise<boolean> => {
    if (!connected) {
      alert("Wallet not connected!");
      return false;
    }
    if (!isNetworkValid) {
      alert("Wrong network. Please switch your wallet to Shelbynet (api.shelbynet.shelby.xyz/v1) to continue.");
      return false;
    }

    if (userBalance < feeAmount) {
      alert(`Insufficient ShelbyUSD balance. You need ${feeAmount} to proceed.`);
      return false;
    }

    if (!signMessage) {
      alert("Wallet does not support signature confirmation.");
      return false;
    }

    const nonce = Math.random().toString(36).slice(2, 12);
    const message = `Shelby Protocol Signature Request\n\nPay ${feeAmount} ShelbyUSD for:\n${description}\n\nWallet: ${account?.address?.toString() ?? "unknown"}\nNonce: ${nonce}`;

    try {
      await signMessage({
        message,
        nonce,
        application: true,
      });
    } catch (error) {
      console.error("Wallet signature request declined or failed:", error);
      alert("Wallet confirmation was cancelled or failed.");
      return false;
    }

    // Simulate blockchain delay after wallet confirmation
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    deductBalance(feeAmount);
    return true;
  };

  return { processFee };
}
