'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useMutation } from '@tanstack/react-query'
import { Video, Zap, RefreshCw, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { FileUpload } from '@/components/shared/file-upload'
import { ModelSelector } from '@/components/shared/model-selector'
import { GenerationQueue } from '@/components/shared/generation-queue'
import { useGenerationStore } from '@/stores/generation.store'
import { useUpload } from '@/hooks/use-upload'
import { useCredits } from '@/hooks/use-credits'
import apiClient from '@/lib/api-client'
import { generateId } from '@/lib/utils'

const VIDEO_MODELS = [
  { id: 'wan21', name: 'wan21', displayName: 'Wan 2.1', description: 'Modern video generator, smooth motion and high quality', creditCost: 5, badge: 'New' as const, provider: 'Wan-AI' },
  { id: 'svd', name: 'svd', displayName: 'Stable Video Diffusion', description: 'Realistic motion from images', creditCost: 5, provider: 'Stability AI' },
  { id: 'cogvideox', name: 'cogvideox', displayName: 'CogVideoX', description: 'Excellent semantic understanding and camera controls', creditCost: 5, provider: 'Tsinghua University' },
]

const VIDEO_GEN_CREDIT_COST = 5

export default function ImageToVideoPage() {
  const { addJob } = useGenerationStore()
  const { data: credits } = useCredits()
  const { upload, isUploading, progress } = useUpload()

  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState('wan21')
  const [duration, setDuration] = useState(4)
  const [fps, setFps] = useState(24)
  const [motionIntensity, setMotionIntensity] = useState(127)

  const handleFile = async (file: File) => {
    const result = await upload(file)
    if (result) setImageUrl(result.url)
  }

  const generateMutation = useMutation({
    mutationFn: async () => {
      if (!imageUrl) throw new Error('Source image is required')
      const response = await apiClient.post('/generate/video-gen', {
        sourceImageUrl: imageUrl,
        modelId: selectedModel,
        duration,
        fps,
        options: {
          motionIntensity,
        },
      })
      return response.data.data
    },
    onSuccess: (data) => {
      const jobId = data.jobId || generateId()
      addJob({
        id: jobId,
        type: 'image_to_video',
        status: 'pending',
        prompt: 'Image to Video',
        model: selectedModel,
        creditCost: VIDEO_GEN_CREDIT_COST,
        createdAt: new Date().toISOString(),
      })
      toast.success('Video generation queued!')
    },
    onError: () => toast.error('Failed to start video generation'),
  })

  const canGenerate = !!imageUrl && !isUploading
  const hasCredits = (credits?.credits ?? 0) >= VIDEO_GEN_CREDIT_COST

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Image to Video</h2>
        <p className="text-gray-400 text-sm mt-1">Animate your static images into cinematic clips</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Left Side: Controls */}
        <div className="space-y-5">
          {/* Upload */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
              <Video className="w-4 h-4 text-violet-400" />
              Source Image
            </h3>
            <FileUpload
              onFile={handleFile}
              onRemove={() => setImageUrl(null)}
              preview={imageUrl}
              isUploading={isUploading}
              uploadProgress={progress}
              label="Drop your image here"
              description="JPG, PNG, WebP up to 10MB"
            />
          </div>

          {/* Model Selection */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-4">AI Model</h3>
            <ModelSelector
              models={VIDEO_MODELS}
              selectedModel={selectedModel}
              onSelect={setSelectedModel}
            />
          </div>

          {/* Settings */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-300">Video Settings</h3>

            {/* Motion Intensity */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Motion Intensity</span>
                <span className="text-sm font-bold text-white">{motionIntensity}</span>
              </div>
              <input
                type="range" min={1} max={255} step={1} value={motionIntensity}
                onChange={(e) => setMotionIntensity(Number(e.target.value))}
                className="w-full accent-purple-500 h-1.5 rounded-full"
              />
            </div>

            {/* Duration */}
            <div className="grid grid-cols-2 gap-4 border-t border-white/[0.05] pt-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Duration</label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full bg-white/[0.05] border border-white/[0.1] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500/50"
                >
                  <option value={4} className="bg-slate-900">4 Seconds</option>
                  <option value={8} className="bg-slate-900">8 Seconds</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1.5">FPS (Frame Rate)</label>
                <select
                  value={fps}
                  onChange={(e) => setFps(Number(e.target.value))}
                  className="w-full bg-white/[0.05] border border-white/[0.1] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500/50"
                >
                  <option value={24} className="bg-slate-900">24 FPS</option>
                  <option value={30} className="bg-slate-900">30 FPS</option>
                </select>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <motion.button
            whileHover={{ scale: canGenerate ? 1.01 : 1 }}
            whileTap={{ scale: canGenerate ? 0.99 : 1 }}
            onClick={() => canGenerate && generateMutation.mutate()}
            disabled={!canGenerate || generateMutation.isPending || !hasCredits}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-purple-500/25"
          >
            {generateMutation.isPending ? (
              <><RefreshCw className="w-5 h-5 animate-spin" />Generating Video...</>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Video
                <div className="flex items-center gap-1 ml-1 bg-white/20 rounded-lg px-2 py-0.5 text-sm">
                  <Zap className="w-3 h-3 text-amber-300" />
                  {VIDEO_GEN_CREDIT_COST}
                </div>
              </>
            )}
          </motion.button>
          {!hasCredits && canGenerate && (
            <p className="text-xs text-red-400 text-center mt-2">
              Insufficient credits. Video Gen requires {VIDEO_GEN_CREDIT_COST} credits.
            </p>
          )}
        </div>

        {/* Right Side: Active Queue */}
        <div className="space-y-5">
          <GenerationQueue />
        </div>
      </div>
    </div>
  )
}
