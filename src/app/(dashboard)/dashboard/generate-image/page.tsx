"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Sparkles,
  Zap,
  Download,
  Plus,
  RefreshCw,
  Share2,
  Settings2,
} from "lucide-react";
import { toast } from "sonner";
import { PromptEditor } from "@/components/shared/prompt-editor";
import { ModelSelector } from "@/components/shared/model-selector";
import { GenerationQueue } from "@/components/shared/generation-queue";
import { useGenerationStore } from "@/stores/generation.store";
import { useCredits } from "@/hooks/use-credits";
import { useGenerations } from "@/hooks/use-generations";
import apiClient from "@/lib/api-client";
import { generateId, getMediaUrl } from "@/lib/utils";

const IMAGE_MODELS = [
  {
    id: "flux-schnell",
    name: "flux-schnell",
    displayName: "Flux.1 Schnell",
    description: "Ultra-fast generation, great for iteration",
    creditCost: 2,
    badge: "Fast" as const,
    provider: "Black Forest Labs",
  },
  {
    id: "flux-dev",
    name: "flux-dev",
    displayName: "Flux.1 Dev",
    description: "High quality, detailed outputs",
    creditCost: 5,
    badge: "Quality" as const,
    provider: "Black Forest Labs",
  },
  {
    id: "sdxl",
    name: "sdxl",
    displayName: "SDXL",
    description: "Stable Diffusion XL, versatile and capable",
    creditCost: 3,
    badge: "Popular" as const,
    provider: "Stability AI",
  },
  {
    id: "sd15",
    name: "sd15",
    displayName: "SD 1.5",
    description: "Classic Stable Diffusion, wide LoRA support",
    creditCost: 1,
    provider: "Stability AI",
  },
];

const ASPECT_RATIOS = [
  { label: "1:1", value: "1:1", width: 1024, height: 1024 },
  { label: "16:9", value: "16:9", width: 1344, height: 768 },
  { label: "9:16", value: "9:16", width: 768, height: 1344 },
  { label: "4:3", value: "4:3", width: 1152, height: 864 },
  { label: "3:4", value: "3:4", width: 864, height: 1152 },
];

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  model: string;
}

export default function GenerateImagePage() {
  const queryClient = useQueryClient();
  const { addJob } = useGenerationStore();
  const { data: credits } = useCredits();

  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [selectedModel, setSelectedModel] = useState("flux-schnell");
  const [selectedRatio, setSelectedRatio] = useState("1:1");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [steps, setSteps] = useState(20);
  const [guidance, setGuidance] = useState(7.5);
  const [seed, setSeed] = useState<number | "random">("random");
  const [batchSize, setBatchSize] = useState(1);
  const [quality, setQuality] = useState<"standard" | "hd">("standard");
  const [promptHistory, setPromptHistory] = useState<string[]>([]);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isEnhancing, setIsEnhancing] = useState(false);

  const { data: generationsData } = useGenerations(1, 20);

  // Synchronize history and completed jobs to state
  useEffect(() => {
    if (generationsData?.data) {
      const textToImageGens = generationsData.data
        .filter(
          (g) =>
            g.type === "text_to_image" &&
            g.status === "completed" &&
            g.outputAssets &&
            g.outputAssets.length > 0,
        )
        .flatMap(
          (g) =>
            g.outputAssets?.map((asset) => ({
              id: g.id,
              url: asset.url,
              prompt: g.prompt || "",
              model: g.model || "",
            })) || [],
        );
      setGeneratedImages(textToImageGens);
    }
  }, [generationsData]);

  const selectedRatioObj = ASPECT_RATIOS.find(
    (r) => r.value === selectedRatio,
  )!;
  const selectedModelObj = IMAGE_MODELS.find((m) => m.id === selectedModel)!;
  const creditCost =
    selectedModelObj.creditCost * batchSize * (quality === "hd" ? 2 : 1);

  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiClient.post("/generate/text-to-image", {
        prompt,
        negativePrompt,
        model: selectedModel,
        width: selectedRatioObj.width,
        height: selectedRatioObj.height,
        steps,
        guidanceScale: guidance,
        seed: seed === "random" ? Math.floor(Math.random() * 2147483647) : seed,
        batchSize,
        quality,
      });
      return response.data.data;
    },
    onMutate: () => {
      if (prompt && !promptHistory.includes(prompt)) {
        setPromptHistory((prev) => [prompt, ...prev.slice(0, 4)]);
      }
    },
    onSuccess: (data) => {
      const jobId = data.jobId || generateId();
      addJob({
        id: jobId,
        type: "text_to_image",
        status: "pending",
        prompt,
        model: selectedModel,
        creditCost,
        createdAt: new Date().toISOString(),
      });
      toast.success("Generation started!");
    },
    onError: () => toast.error("Failed to start generation"),
  });

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) return;
    setIsEnhancing(true);
    try {
      const response = await apiClient.post("/prompts/enhance", { prompt });
      setPrompt(response.data.data.enhancedPrompt);
      toast.success("Prompt enhanced!");
    } catch {
      toast.error("Failed to enhance prompt");
    } finally {
      setIsEnhancing(false);
    }
  };

  const canGenerate =
    prompt.trim().length > 0 && (credits?.credits ?? 0) >= creditCost;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Generate Image</h2>
        <p className="text-gray-400 text-sm mt-1">
          Create stunning AI images from text descriptions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Left: Controls */}
        <div className="space-y-5">
          {/* Prompt */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
            <PromptEditor
              prompt={prompt}
              onPromptChange={setPrompt}
              negativePrompt={negativePrompt}
              onNegativePromptChange={setNegativePrompt}
              onEnhance={handleEnhancePrompt}
              isEnhancing={isEnhancing}
              promptHistory={promptHistory}
              placeholder="A majestic dragon soaring over a neon-lit cyberpunk city at night, volumetric lighting, 8k, ultra realistic..."
            />
          </div>

          {/* Model */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-4">
              AI Model
            </h3>
            <ModelSelector
              models={IMAGE_MODELS}
              selectedModel={selectedModel}
              onSelect={setSelectedModel}
            />
          </div>

          {/* Aspect Ratio */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-4">
              Aspect Ratio
            </h3>
            <div className="flex flex-wrap gap-2">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio.value}
                  onClick={() => setSelectedRatio(ratio.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedRatio === ratio.value
                      ? "bg-violet-600/25 border border-violet-500/50 text-white"
                      : "bg-white/[0.04] border border-white/[0.08] text-gray-400 hover:text-white hover:bg-white/[0.08]"
                  }`}
                >
                  {ratio.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-600 mt-3">
              {selectedRatioObj.width} × {selectedRatioObj.height} px
            </p>
          </div>

          {/* Advanced Settings */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl overflow-hidden">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between p-5 text-sm font-semibold text-gray-300 hover:text-white transition-colors"
            >
              <div className="flex items-center gap-2">
                <Settings2 className="w-4 h-4" />
                Advanced Settings
              </div>
              <motion.div
                animate={{ rotate: showAdvanced ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </motion.div>
            </button>

            {showAdvanced && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="px-5 pb-5 space-y-5 border-t border-white/[0.06]"
              >
                {/* Steps */}
                <div className="pt-5">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-gray-400">
                      Inference Steps
                    </label>
                    <span className="text-xs font-bold text-white">
                      {steps}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={50}
                    value={steps}
                    onChange={(e) => setSteps(Number(e.target.value))}
                    className="w-full accent-purple-500 h-1.5 rounded-full"
                  />
                </div>

                {/* Guidance */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-gray-400">
                      Guidance Scale (CFG)
                    </label>
                    <span className="text-xs font-bold text-white">
                      {guidance}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={20}
                    step={0.5}
                    value={guidance}
                    onChange={(e) => setGuidance(Number(e.target.value))}
                    className="w-full accent-purple-500 h-1.5 rounded-full"
                  />
                </div>

                {/* Seed */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-2">
                    Seed
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={seed === "random" ? "" : seed}
                      onChange={(e) =>
                        setSeed(
                          e.target.value ? Number(e.target.value) : "random",
                        )
                      }
                      placeholder="Random"
                      className="flex-1 bg-white/[0.05] border border-white/[0.1] rounded-lg px-3 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-500/50"
                    />
                    <button
                      onClick={() => setSeed("random")}
                      className="px-3 py-2 text-xs bg-white/[0.06] border border-white/[0.1] rounded-lg text-gray-400 hover:text-white transition-all"
                    >
                      Random
                    </button>
                  </div>
                </div>

                {/* Batch Size */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-2">
                    Batch Size
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4].map((b) => (
                      <button
                        key={b}
                        onClick={() => setBatchSize(b)}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                          batchSize === b
                            ? "bg-violet-600/25 border border-violet-500/50 text-white"
                            : "bg-white/[0.04] border border-white/[0.08] text-gray-400 hover:text-white"
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quality */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-2">
                    Quality
                  </label>
                  <div className="flex gap-2">
                    {["standard", "hd"].map((q) => (
                      <button
                        key={q}
                        onClick={() => setQuality(q as "standard" | "hd")}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                          quality === q
                            ? "bg-violet-600/25 border border-violet-500/50 text-white"
                            : "bg-white/[0.04] border border-white/[0.08] text-gray-400 hover:text-white"
                        }`}
                      >
                        {q === "hd" ? "HD (2x cost)" : "Standard"}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Generate Button */}
          <motion.button
            whileHover={{ scale: canGenerate ? 1.01 : 1 }}
            whileTap={{ scale: canGenerate ? 0.99 : 1 }}
            onClick={() => canGenerate && generateMutation.mutate()}
            disabled={!canGenerate || generateMutation.isPending}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-purple-500/25 text-base"
          >
            {generateMutation.isPending ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate
                <div className="flex items-center gap-1 ml-1 bg-white/20 rounded-lg px-2 py-0.5 text-sm">
                  <Zap className="w-3 h-3 text-amber-300" />
                  {creditCost}
                </div>
              </>
            )}
          </motion.button>

          {!canGenerate && !generateMutation.isPending && (
            <p className="text-center text-xs text-gray-500">
              {!prompt.trim()
                ? "Enter a prompt to generate"
                : `Not enough credits (need ${creditCost})`}
            </p>
          )}
        </div>

        {/* Right: Queue & Results */}
        <div className="space-y-5">
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
            <GenerationQueue maxItems={5} />
          </div>

          {generatedImages.length > 0 && (
            <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
              <h3 className="text-sm font-semibold text-gray-300 mb-4">
                Generated Images
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {generatedImages.map((img) => (
                  <div
                    key={img.id}
                    className="group relative aspect-square rounded-xl overflow-hidden bg-white/[0.04]"
                  >
                    <img
                      src={getMediaUrl(img.url)}
                      alt={img.prompt}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <a
                        href={getMediaUrl(img.url)}
                        download
                        className="p-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-all"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                      <button className="p-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-all">
                        <Plus className="w-4 h-4" />
                      </button>
                      <button className="p-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-all">
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
