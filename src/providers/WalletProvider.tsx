"use client";

import { AptosWalletAdapterProvider } from "@aptos-labs/wallet-adapter-react";
import { PropsWithChildren } from "react";
import { Network } from "@aptos-labs/ts-sdk";

// Shelbynet is a custom Aptos-based network.
// Use the SDK's built-in Shelbynet network constant so the wallet adapter
// can initialize it with the correct network parameters.
export function WalletProvider({ children }: PropsWithChildren) {
  return (
    <AptosWalletAdapterProvider
      autoConnect={true}
      dappConfig={{
        network: Network.SHELBYNET,
      }}
      onError={(error) => {
        console.error("Wallet provider error:", error);
      }}
    >
      {children}
    </AptosWalletAdapterProvider>
  );
}
