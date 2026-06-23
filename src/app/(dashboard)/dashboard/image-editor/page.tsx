'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useMutation } from '@tanstack/react-query'
import { Wand2, Zap, RefreshCw, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { FileUpload } from '@/components/shared/file-upload'
import { ModelSelector } from '@/components/shared/model-selector'
import { PromptEditor } from '@/components/shared/prompt-editor'
import { GenerationQueue } from '@/components/shared/generation-queue'
import { useGenerationStore } from '@/stores/generation.store'
import { useUpload } from '@/hooks/use-upload'
import { useCredits } from '@/hooks/use-credits'
import apiClient from '@/lib/api-client'
import { generateId, getMediaUrl } from '@/lib/utils'

const EDIT_MODELS = [
  { id: 'sdxl-img2img', name: 'sdxl-img2img', displayName: 'SDXL', description: 'High quality image-to-image with SDXL', creditCost: 4, badge: 'Quality' as const, provider: 'Stability AI' },
  { id: 'controlnet', name: 'controlnet', displayName: 'ControlNet', description: 'Precise control with structural guidance', creditCost: 5, provider: 'Community' },
  { id: 'ip-adapter', name: 'ip-adapter', displayName: 'IP-Adapter', description: 'Style transfer from reference images', creditCost: 4, badge: 'Popular' as const, provider: 'tencent-ailab' },
  { id: 'instruct-pix2pix', name: 'instruct-pix2pix', displayName: 'InstructPix2Pix', description: 'Edit images with text instructions', creditCost: 3, badge: 'New' as const, provider: 'Tim Brooks' },
]

const TOOLS = [
  { id: 'style_transfer', label: 'Style Transfer', desc: 'Apply artistic styles' },
  { id: 'inpainting', label: 'Inpainting', desc: 'Fill in masked areas' },
  { id: 'outpainting', label: 'Outpainting', desc: 'Expand image bounds' },
  { id: 'enhancement', label: 'Enhancement', desc: 'Upscale & improve' },
  { id: 'object_replace', label: 'Object Replace', desc: 'Replace specific objects' },
]

export default function ImageEditorPage() {
  const { addJob, activeJobs } = useGenerationStore()
  const { data: credits } = useCredits()
  const { upload, isUploading, progress } = useUpload()

  const [sourceFile, setSourceFile] = useState<File | null>(null)
  const [sourceUrl, setSourceUrl] = useState<string | null>(null)
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [prompt, setPrompt] = useState('')
  const [selectedModel, setSelectedModel] = useState('sdxl-img2img')
  const [selectedTool, setSelectedTool] = useState('style_transfer')
  const [strength, setStrength] = useState(0.75)
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null)
  const [currentJobId, setCurrentJobId] = useState<string | null>(null)

  // Listen to activeJobs to update resultUrl when current job finishes
  useEffect(() => {
    if (!currentJobId) return
    const job = activeJobs.find((j) => j.id === currentJobId)
    if (job) {
      if (job.status === 'completed' && job.outputUrls && job.outputUrls.length > 0) {
        setResultUrl(job.outputUrls[0])
        setCurrentJobId(null)
      } else if (job.status === 'failed') {
        setCurrentJobId(null)
      }
    }
  }, [activeJobs, currentJobId])

  const selectedModelObj = EDIT_MODELS.find((m) => m.id === selectedModel)!

  const handleFile = async (file: File, previewUrl?: string) => {
    setSourceFile(file)
    setSourceUrl(previewUrl || null)
    const result = await upload(file)
    if (result) setUploadedUrl(result.url)
  }

  const processMutation = useMutation({
    mutationFn: async () => {
      if (!uploadedUrl) throw new Error('No image uploaded')
      const response = await apiClient.post('/generate/image-to-image', {
        imageUrl: uploadedUrl,
        prompt,
        model: selectedModel,
        tool: selectedTool,
        strength,
      })
      return response.data.data
    },
    onSuccess: (data) => {
      const jobId = data.jobId || generateId()
      setCurrentJobId(jobId)
      addJob({
        id: jobId,
        type: 'image_to_image',
        status: 'pending',
        prompt,
        model: selectedModel,
        creditCost: selectedModelObj.creditCost,
        createdAt: new Date().toISOString(),
      })
      toast.success('Processing started!')
    },
    onError: () => toast.error('Failed to start processing'),
  })

  const canProcess = !!uploadedUrl && prompt.trim().length > 0

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Image Editor</h2>
        <p className="text-gray-400 text-sm mt-1">Transform and edit images using AI</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Left Controls */}
        <div className="space-y-5">
          {/* Tool Selection */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-4">Edit Tool</h3>
            <div className="flex flex-wrap gap-2">
              {TOOLS.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => setSelectedTool(tool.id)}
                  title={tool.desc}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedTool === tool.id
                      ? 'bg-violet-600/25 border border-violet-500/50 text-white'
                      : 'bg-white/[0.04] border border-white/[0.08] text-gray-400 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  {tool.label}
                </button>
              ))}
            </div>
          </div>

          {/* Upload */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-4">Source Image</h3>
            <FileUpload
              onFile={handleFile}
              onRemove={() => { setSourceFile(null); setSourceUrl(null); setUploadedUrl(null) }}
              preview={sourceUrl}
              isUploading={isUploading}
              uploadProgress={progress}
              label="Drop your image here"
              description="JPG, PNG, WebP up to 20MB"
            />
          </div>

          {/* Prompt */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
            <PromptEditor
              prompt={prompt}
              onPromptChange={setPrompt}
              placeholder={
                selectedTool === 'style_transfer' ? 'Paint in the style of Van Gogh with swirling brushstrokes...' :
                selectedTool === 'inpainting' ? 'A beautiful garden with blooming roses...' :
                selectedTool === 'object_replace' ? 'Replace the car with a vintage bicycle...' :
                'Describe the transformation you want...'
              }
            />
          </div>

          {/* Model */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-4">AI Model</h3>
            <ModelSelector models={EDIT_MODELS} selectedModel={selectedModel} onSelect={setSelectedModel} />
          </div>

          {/* Strength Slider */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-300">Edit Strength / Denoise</h3>
              <span className="text-sm font-bold text-white">{Math.round(strength * 100)}%</span>
            </div>
            <input
              type="range" min={0.1} max={1} step={0.05} value={strength}
              onChange={(e) => setStrength(Number(e.target.value))}
              className="w-full accent-purple-500 h-1.5 rounded-full"
            />
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              <span>Preserve original</span>
              <span>Full transformation</span>
            </div>
          </div>

          {/* Process Button */}
          <motion.button
            whileHover={{ scale: canProcess ? 1.01 : 1 }}
            whileTap={{ scale: canProcess ? 0.99 : 1 }}
            onClick={() => canProcess && processMutation.mutate()}
            disabled={!canProcess || processMutation.isPending || isUploading}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-purple-500/25"
          >
            {processMutation.isPending ? (
              <><RefreshCw className="w-5 h-5 animate-spin" />Processing...</>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                Process Image
                <div className="flex items-center gap-1 ml-1 bg-white/20 rounded-lg px-2 py-0.5 text-sm">
                  <Zap className="w-3 h-3 text-amber-300" />
                  {selectedModelObj.creditCost}
                </div>
              </>
            )}
          </motion.button>
        </div>

        {/* Right: Preview & Queue */}
        <div className="space-y-5">
          {/* Before/After preview */}
          {sourceUrl && (
            <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
              <h3 className="text-sm font-semibold text-gray-300 mb-4">Preview</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-500 mb-2">Before</p>
                  <div className="aspect-square rounded-xl overflow-hidden bg-white/[0.04]">
                    <img src={getMediaUrl(sourceUrl)} alt="Source" className="w-full h-full object-cover" />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-2">After</p>
                  <div className="aspect-square rounded-xl overflow-hidden bg-white/[0.04] flex items-center justify-center">
                    {resultUrl ? (
                      <img src={getMediaUrl(resultUrl)} alt="Result" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center">
                        <ArrowRight className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                        <p className="text-xs text-gray-600">Result appears here</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Queue */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
            <GenerationQueue maxItems={5} />
          </div>
        </div>
      </div>
    </div>
  )
}
