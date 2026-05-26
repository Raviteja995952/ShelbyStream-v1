"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState, type DragEvent } from "react";
import Link from "next/link";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CloudUpload, Activity, Layers, Upload, Zap } from "lucide-react";
import { useFees, FEE_SCHEDULE } from "@/hooks/useFees";
import { useAppStore, type VideoData } from "@/lib/store";
import { ShelbyBlobClient, ShelbyClient, createDefaultErasureCodingProvider, expectedTotalChunksets, generateCommitments } from "@shelby-protocol/sdk/browser";
import { Aptos, AptosConfig, Network } from "@aptos-labs/ts-sdk";
import { ShelbyNetConnectionMonitor } from "@/components/network/ShelbyNetConnectionMonitor";

export default function Dashboard() {
  const { account, signAndSubmitTransaction } = useWallet();
  const { processFee } = useFees();
  const { videos, addVideo, incrementStorage, incrementVideoViews } = useAppStore();
  const [uploadState, setUploadState] = useState<"idle" | "chunking" | "uploading" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const [isPremium, setIsPremium] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [recordStorageIncrement, setRecordStorageIncrement] = useState(false);
  const [pendingUpload, setPendingUpload] = useState<VideoData | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Initialize Shelby client
  const shelbyClient = new ShelbyClient({
    network: Network.SHELBYNET,
    apiKey: process.env.NEXT_PUBLIC_SHELBY_API_KEY,
  });

  const myUploads = videos.filter((video) => video.creator === account?.address?.toString());

  const handleFileSelect = (files: FileList | null) => {
    if (!files?.length) return;
    const file = files[0];
    setSelectedFile(file);
    setTitle(file.name.replace(/\.[^/.]+$/, ""));
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(false);
    handleFileSelect(event.dataTransfer.files);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleUploadClick = async () => {
    if (!selectedFile) {
      alert("Please select a video file before uploading.");
      return;
    }

    if (!account) {
      alert("Please connect your wallet first.");
      return;
    }

    const totalFee = FEE_SCHEDULE.UPLOAD + (isPremium ? FEE_SCHEDULE.PREMIUM_PUBLISH : 0);
    const success = await processFee(totalFee, `Video Upload${isPremium ? " + Premium Listing" : ""}`);
    if (!success) return;

    setUploadState("chunking");
    setProgress(0);

    try {
      // Step 1: Chunking phase
      const chunkInterval = setInterval(() => {
        setProgress((p) => {
          if (p >= 30) {
            clearInterval(chunkInterval);
            setUploadState("uploading");
            performShelbyUpload();
            return 30;
          }
          return p + 3;
        });
      }, 200);

    } catch (error) {
      console.error("Upload failed:", error);
      alert("Upload failed. Please try again.");
      setUploadState("idle");
      setProgress(0);
    }
  };

  const performShelbyUpload = async () => {
    if (!selectedFile || !account) return;

    try {
      // Convert file to Uint8Array for Shelby upload in the browser
      const fileData = new Uint8Array(await selectedFile.arrayBuffer());

      // Create blob name and expiration
      const blobName = `${Date.now()}-${selectedFile.name}`;
      const expirationMicros = Date.now() * 1000 + 365 * 24 * 60 * 60 * 1_000_000; // 1 year in microseconds

      const provider = await createDefaultErasureCodingProvider();
      const commitments = await generateCommitments(provider, fileData);

      const registerPayload = ShelbyBlobClient.createRegisterBlobPayload({
        account: account.address,
        blobName,
        blobMerkleRoot: commitments.blob_merkle_root,
        blobSize: commitments.raw_data_size,
        numChunksets: expectedTotalChunksets(commitments.raw_data_size),
        expirationMicros,
        encoding: 0,
      });

      const aptos = new Aptos(new AptosConfig({
        network: Network.SHELBYNET,
        fullnode: "https://api.shelbynet.shelby.xyz/v1"
      }));
      const gasEstimate = await aptos.getGasPriceEstimation();
      const gasUnitPrice = gasEstimate.prioritized_gas_estimate ?? gasEstimate.gas_estimate;

      let transactionHash: string | undefined;
      try {
        const transaction = await aptos.transaction.build.simple({
          sender: account.address,
          data: registerPayload,
        });
        
        const [simResult] = await aptos.transaction.simulate.simple({
          signerPublicKey: account.publicKey,
          transaction,
        });
        
        if (!simResult.success) {
          throw new Error(`Simulation failed: ${simResult.vm_status}. Please ensure you have Shelbynet APT for gas fees.`);
        }

        // The older Wallet Adapter version expects a strict JSON payload format.
        // It fails to serialize raw Uint8Arrays over window.postMessage (resulting in objects),
        // and treats Hex strings as literal ASCII strings (resulting in 66-byte lengths).
        // We must explicitly convert the Uint8Array at index 2 (blobMerkleRoot) to a plain Array of numbers.
        const safeFunctionArguments = [...registerPayload.functionArguments];
        const merkleRootArg = safeFunctionArguments[2] as any;
        
        // Convert to plain number[] array
        let numberArray: number[] = [];
        if (merkleRootArg) {
          const iterableArg = merkleRootArg.length !== undefined ? merkleRootArg : Object.values(merkleRootArg);
          numberArray = Array.from(iterableArg as any).map(Number);
        }

        safeFunctionArguments[2] = numberArray;

        const safePayload = {
          ...registerPayload,
          functionArguments: safeFunctionArguments
        };

        const transactionResponse = await signAndSubmitTransaction({
          data: safePayload as any,
          options: {
            maxGasAmount: 5000,
            gasUnitPrice,
          },
        });

        transactionHash = transactionResponse.hash;
      } catch (transactionError: any) {
        console.error("Shelby register transaction failed:", transactionError);
        const errorMessage = transactionError?.message || String(transactionError) || "Unknown wallet error";
        alert(`Shelby registration failed: ${errorMessage}`);
        setUploadState("idle");
        setProgress(0);
        return;
      }

      try {
        await shelbyClient.rpc.putBlob({
          account: account.address,
          blobName,
          blobData: fileData,
          totalBytes: fileData.byteLength,
        });
        console.log("Shelby upload successful for blob:", blobName);
      } catch (rpcError) {
        console.error("Shelby RPC putBlob failed:", rpcError);
        alert(`Shelby RPC upload failed: ${String(rpcError)}`);
        setUploadState("idle");
        setProgress(0);
        return;
      }

      // Update progress during upload
      const uploadInterval = setInterval(() => {
        setProgress((p) => {
          if (p >= 100) {
            clearInterval(uploadInterval);
            setUploadState("done");

            // Create video entry with Shelby blob name as hash
            const newVideo: VideoData = {
              id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              title: title.trim() || selectedFile.name,
              description: description.trim() || "Uploaded to Shelby decentralized storage.",
              blobHash: blobName, // Use blobName as identifier
              views: 0,
              creator: account.address.toString(),
              isPremium,
              thumbnailUrl: URL.createObjectURL(selectedFile),
              uploadAt: new Date().toISOString(),
            };

            setPendingUpload(newVideo);
            setRecordStorageIncrement(true);
            setSelectedFile(null);
            setTitle("");
            setDescription("");
            return 100;
          }
          return p + 7;
        });
      }, 300);

    } catch (error) {
      console.error("Shelby upload failed:", error);
      alert("Upload to Shelby failed. Please try again.");
      setUploadState("idle");
      setProgress(0);
    }
  };

  useEffect(() => {
    if (pendingUpload) {
      addVideo(pendingUpload);
      setPendingUpload(null);
    }
  }, [pendingUpload, addVideo]);

  useEffect(() => {
    if (uploadState === "done" && recordStorageIncrement) {
      incrementStorage(15024000);
      setRecordStorageIncrement(false);
    }
  }, [uploadState, recordStorageIncrement, incrementStorage]);

  return (
    <div className="w-full flex-1 flex flex-col gap-8 pb-10 mt-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-white glow-text mb-2">Creator <span className="text-[var(--primary)]">Terminal</span></h1>
          <p className="text-gray-400">Manage your decentralized media across the Shelby ecosystem.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Card className="px-4 py-2 flex items-center gap-3">
            <Layers className="text-[var(--accent)]" size={20} />
            <div>
              <p className="text-xs text-gray-400">Total Storage</p>
              <p className="text-sm font-bold text-white font-mono">1.2 GB / 5.0 GB</p>
            </div>
          </Card>
          <Card className="px-4 py-2 flex items-center gap-3">
            <Activity className="text-success" size={20} />
            <div>
              <p className="text-xs text-gray-400">Network Speed</p>
              <p className="text-sm font-bold text-success font-mono">840 MB/s</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Network Monitor Hero Section */}
      <ShelbyNetConnectionMonitor />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Upload Form */}
        <Card glow className="col-span-1 lg:col-span-2 p-6 flex flex-col gap-6">
          <div className="border-b border-[var(--surface-border)] pb-4">
            <h2 className="text-2xl font-bold flex items-center gap-2 text-white">
              <CloudUpload className="text-[var(--primary)]" />
              Upload Blob Media
            </h2>
          </div>

          <div
            className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center cursor-pointer bg-white/5 transition-colors ${dragOver ? "border-[var(--primary)] bg-[rgba(79,70,229,0.12)]" : "border-[var(--surface-border)] hover:border-[var(--primary)]/50"}`}
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <Upload size={48} className="text-gray-500 mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">Drag & Drop Media to Shelby Nodes</h3>
            <p className="text-sm text-gray-400">MP4, WEBM, MKV (Max 2GB per chunk)</p>
            {selectedFile ? (
              <div className="mt-4 rounded-xl bg-black/50 px-4 py-3 text-left w-full max-w-md">
                <p className="text-sm text-gray-300">Selected file:</p>
                <p className="font-semibold text-white truncate">{selectedFile.name}</p>
                <p className="text-xs text-gray-400">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            ) : (
              <p className="mt-4 text-xs text-gray-400">Click or drop a file here to select it.</p>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/webm,video/x-matroska"
              className="hidden"
              onChange={(event) => handleFileSelect(event.target.files)}
            />
          </div>

          <div className="flex flex-col gap-4">
            <input value={title} onChange={(e) => setTitle(e.target.value)} type="text" placeholder="Video Title" className="w-full bg-black/40 border border-[var(--surface-border)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[var(--primary)]" />
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" rows={3} className="w-full bg-black/40 border border-[var(--surface-border)] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[var(--primary)]"></textarea>
            
            <div className="flex items-center gap-3 mt-2">
              <input type="checkbox" id="premium" className="w-5 h-5 accent-[var(--warning)]" checked={isPremium} onChange={(e) => setIsPremium(e.target.checked)} />
              <label htmlFor="premium" className="text-gray-300 font-medium">Premium Token-Gated (+0.1 ShelbyUSD)</label>
            </div>
            
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-gray-400 font-mono">
                Est. Fee: {(FEE_SCHEDULE.UPLOAD + (isPremium ? FEE_SCHEDULE.PREMIUM_PUBLISH : 0)).toFixed(2)} ShelbyUSD
              </div>
              <Button size="lg" onClick={handleUploadClick} disabled={(uploadState !== "idle" && uploadState !== "done") || !selectedFile}>
                {uploadState === "idle" ? "Upload to Ecosystem" : uploadState === "done" ? "Upload Complete" : "Processing..."}
              </Button>
            </div>
          </div>

          {/* Upload Progress Simulation */}
          {uploadState !== "idle" && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 p-4 rounded-xl bg-black/40 border border-[var(--surface-border)]">
               <div className="flex items-center justify-between mb-2">
                 <span className="text-white text-sm font-bold flex items-center gap-2">
                   {uploadState === "chunking" && <><Layers size={14} className="animate-spin" /> Chunking via Clay Erasure</>}
                   {uploadState === "uploading" && <><CloudUpload size={14} className="animate-pulse text-[var(--primary)]" /> Distributing to Placement Groups</>}
                   {uploadState === "done" && <span className="text-success flex items-center gap-2">✅ Blob Finalized & Replicated</span>}
                 </span>
                 <span className="text-[var(--primary)] text-sm font-mono">{progress}%</span>
               </div>
               <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                 <div className="h-full bg-[var(--primary)] transition-all duration-300" style={{ width: `${progress}%` }}></div>
               </div>
            </motion.div>
          )}

        </Card>

        {/* Analytics & Stats Sidebar */}
        <div className="flex flex-col gap-6">
          <Card glow className="p-6">
            <h3 className="text-lg font-bold text-white mb-4">Storage Usage</h3>
            <div className="w-full h-4 bg-gray-800 rounded-full mb-2 overflow-hidden shadow-inner">
               <div className="h-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)]" style={{ width: '24%' }}></div>
            </div>
            <p className="text-xs text-gray-400 text-right">0.05 ShelbyUSD / GB / Month</p>
            <div className="mt-6 flex flex-col gap-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Total Uploads</span>
                <span className="font-bold text-white font-mono">14 Blobs</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Total Streams</span>
                <span className="font-bold text-white font-mono">3,492</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Creator Earnings</span>
                <span className="font-bold text-success font-mono">142.50 S-USD</span>
              </div>
            </div>
          </Card>

          <Card glow className="p-6">
            <h3 className="text-lg font-bold text-white mb-4">Your Latest Uploads</h3>
            {myUploads.length > 0 ? (
              <div className="flex flex-col gap-4">
                {myUploads.slice(0, 3).map((video) => (
                  <div key={video.id} className="rounded-2xl border border-[var(--surface-border)] bg-black/30 p-4">
                    <div className="flex items-start gap-3">
                      <img src={video.thumbnailUrl} alt={video.title} className="w-20 h-14 rounded-xl object-cover" />
                      <div className="flex-1">
                        <p className="text-sm font-bold text-white truncate">{video.title}</p>
                        <p className="text-xs text-gray-400 mt-1">{video.views.toLocaleString()} streams</p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link href={`/watch/${video.id}`} className="inline-flex items-center justify-center rounded-full border border-[var(--primary)] px-3 py-2 text-xs text-[var(--primary)] hover:bg-[var(--primary)]/10 transition">
                        View
                      </Link>
                      <Button size="sm" variant="secondary" onClick={() => incrementVideoViews(video.id, 50)}>
                        Boost Views
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">Your uploads appear here after the first successful Shelby upload.</p>
            )}
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-bold text-white mb-4">Quick AI Services</h3>
            <div className="flex flex-col gap-3">
              <Button variant="secondary" size="sm" className="justify-start gap-2 h-12">
                <Zap size={16} /> Enhance Thumbnails (0.03 S-USD)
              </Button>
              <Button variant="secondary" size="sm" className="justify-start gap-2 h-12">
                <Layers size={16} /> Auto-Tag AI (0.02 S-USD)
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
