import type { Metadata } from "next";
import { Inter, Space_Mono } from "next/font/google";
import "./globals.css";
import { WalletProvider } from "@/providers/WalletProvider";
import { Navbar } from "@/components/Navbar";
import { NetworkWarning } from "@/components/NetworkWarning";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceMono = Space_Mono({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "ShelbyStream | Decentralized Media",
  description: "Next-generation decentralized streaming powered by Shelby blob storage on Aptos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${spaceMono.variable} antialiased min-h-screen flex flex-col relative`}
      >
        <WalletProvider>
          <NetworkWarning />
          <Navbar />
          <main className="flex-1 flex flex-col z-10 w-full max-w-7xl mx-auto px-4 md:px-8 py-6">
            {children}
          </main>
          {/* Animated Background overlay */}
          <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-30">
            <div className="absolute top-1-[20%] left-1/4 w-[500px] h-[500px] bg-[var(--primary)] rounded-full mix-blend-screen filter blur-[150px] opacity-20 animate-[pulse_8s_ease-in-out_infinite]"></div>
            <div className="absolute bottom-[10%] right-1/4 w-[600px] h-[600px] bg-[var(--accent)] rounded-full mix-blend-screen filter blur-[150px] opacity-20"></div>
          </div>
        </WalletProvider>
      </body>
    </html>
  );
}
