"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { Users, Zap, RefreshCw, Sparkles, SwitchCamera } from "lucide-react";
import { toast } from "sonner";
import { FileUpload } from "@/components/shared/file-upload";
import { GenerationQueue } from "@/components/shared/generation-queue";
import { useGenerationStore } from "@/stores/generation.store";
import { useUpload } from "@/hooks/use-upload";
import { useCredits } from "@/hooks/use-credits";
import apiClient from "@/lib/api-client";
import { generateId } from "@/lib/utils";

const FACE_SWAP_CREDIT_COST = 2;

export default function FaceSwapPage() {
  const { addJob } = useGenerationStore();
  const { data: credits } = useCredits();
  const {
    upload: uploadSource,
    isUploading: isUploadingSource,
    progress: sourceProgress,
  } = useUpload();
  const {
    upload: uploadTarget,
    isUploading: isUploadingTarget,
    progress: targetProgress,
  } = useUpload();

  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [targetUrl, setTargetUrl] = useState<string | null>(null);
  const [faceRestoration, setFaceRestoration] = useState(true);
  const [enhancementLevel, setEnhancementLevel] = useState(1);

  const handleSourceFile = async (file: File, previewUrl?: string) => {
    const result = await uploadSource(file);
    if (result) setSourceUrl(result.url);
  };

  const handleTargetFile = async (file: File, previewUrl?: string) => {
    const result = await uploadTarget(file);
    if (result) setTargetUrl(result.url);
  };

  const swapMutation = useMutation({
    mutationFn: async () => {
      if (!sourceUrl || !targetUrl)
        throw new Error("Both images must be uploaded");
      const response = await apiClient.post("/generate/face-swap", {
        sourceUrl,
        targetUrl,
        options: {
          faceRestoration,
          enhancementLevel,
        },
      });
      return response.data.data;
    },
    onSuccess: (data) => {
      const jobId = data.jobId || generateId();
      addJob({
        id: jobId,
        type: "face_swap",
        status: "pending",
        prompt: "Face Swap",
        model: "facefusion",
        creditCost: FACE_SWAP_CREDIT_COST,
        createdAt: new Date().toISOString(),
      });
      toast.success("Face swap job queued!");
    },
    onError: () => toast.error("Failed to start face swap"),
  });

  const canSwap =
    !!sourceUrl && !!targetUrl && !isUploadingSource && !isUploadingTarget;
  const hasCredits = (credits?.credits ?? 0) >= FACE_SWAP_CREDIT_COST;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Face Swap</h2>
        <p className="text-gray-400 text-sm mt-1">
          Realistic face replacement in seconds
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Left Side: Uploads & Options */}
        <div className="space-y-5">
          {/* Upload Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Source Upload */}
            <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5 flex flex-col">
              <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                <SwitchCamera className="w-4 h-4 text-violet-400" />
                Source Face (Target Face to extract)
              </h3>
              <FileUpload
                onFile={handleSourceFile}
                onRemove={() => setSourceUrl(null)}
                preview={sourceUrl}
                isUploading={isUploadingSource}
                uploadProgress={sourceProgress}
                label="Drop face image here"
                description="PNG, JPG, WebP up to 10MB"
                className="flex-1"
              />
            </div>

            {/* Target Upload */}
            <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5 flex flex-col">
              <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                Target Image (Image to paste face onto)
              </h3>
              <FileUpload
                onFile={handleTargetFile}
                onRemove={() => setTargetUrl(null)}
                preview={targetUrl}
                isUploading={isUploadingTarget}
                uploadProgress={targetProgress}
                label="Drop target image here"
                description="PNG, JPG, WebP up to 10MB"
                className="flex-1"
              />
            </div>
          </div>

          {/* Options */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-300">
              Swap Options
            </h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">
                  Face Restoration
                </p>
                <p className="text-xs text-gray-500">
                  Enhance target face sharpness using CodeFormer
                </p>
              </div>
              <input
                type="checkbox"
                checked={faceRestoration}
                onChange={(e) => setFaceRestoration(e.target.checked)}
                className="w-10 h-5 accent-purple-500 bg-white/[0.05] border border-white/[0.1] rounded cursor-pointer"
              />
            </div>

            <div className="border-t border-white/[0.05] pt-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-sm font-medium text-white">
                    Enhancement Level
                  </p>
                  <p className="text-xs text-gray-500">
                    Blend strength and detail sharpening
                  </p>
                </div>
                <span className="text-sm font-bold text-white">
                  x{enhancementLevel}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={3}
                step={1}
                value={enhancementLevel}
                onChange={(e) => setEnhancementLevel(Number(e.target.value))}
                className="w-full accent-purple-500 h-1.5 rounded-full"
              />
            </div>
          </div>

          {/* Process Button */}
          <motion.button
            whileHover={{ scale: canSwap ? 1.01 : 1 }}
            whileTap={{ scale: canSwap ? 0.99 : 1 }}
            onClick={() => canSwap && swapMutation.mutate()}
            disabled={!canSwap || swapMutation.isPending || !hasCredits}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-purple-500/25"
          >
            {swapMutation.isPending ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Swapping Faces...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Start Face Swap
                <div className="flex items-center gap-1 ml-1 bg-white/20 rounded-lg px-2 py-0.5 text-sm">
                  <Zap className="w-3 h-3 text-amber-300" />
                  {FACE_SWAP_CREDIT_COST}
                </div>
              </>
            )}
          </motion.button>
          {!hasCredits && canSwap && (
            <p className="text-xs text-red-400 text-center mt-2">
              Insufficient credits. Face Swap requires {FACE_SWAP_CREDIT_COST}{" "}
              credits.
            </p>
          )}
        </div>

        {/* Right Side: Active Queue */}
        <div className="space-y-5">
          <GenerationQueue />
        </div>
      </div>
    </div>
  );
}
