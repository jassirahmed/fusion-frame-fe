'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useMutation } from '@tanstack/react-query'
import { FileText, Zap, RefreshCw, Eye, MessageSquare, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { FileUpload } from '@/components/shared/file-upload'
import { GenerationQueue } from '@/components/shared/generation-queue'
import { useGenerationStore } from '@/stores/generation.store'
import { useUpload } from '@/hooks/use-upload'
import { useCredits } from '@/hooks/use-credits'
import apiClient from '@/lib/api-client'
import { generateId } from '@/lib/utils'

const ANALYSIS_TOOLS = [
  { id: 'ocr', label: 'OCR Extraction', desc: 'Extract written text from image' },
  { id: 'captioning', label: 'Image Captioning', desc: 'Generate textual description of scene' },
  { id: 'detection', label: 'Object Detection', desc: 'Locate and label objects in image' },
  { id: 'vqa', label: 'Visual Q&A (VQA)', desc: 'Ask questions about the image content' },
]

const OCR_CREDIT_COST = 1

export default function ImageToTextPage() {
  const { addJob } = useGenerationStore()
  const { data: credits } = useCredits()
  const { upload, isUploading, progress } = useUpload()

  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [selectedTool, setSelectedTool] = useState('ocr')
  const [question, setQuestion] = useState('')
  const [analysisResult, setAnalysisResult] = useState<unknown>(null)

  const handleFile = async (file: File) => {
    const result = await upload(file)
    if (result) setImageUrl(result.url)
  }

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      if (!imageUrl) throw new Error('Image is required')
      const response = await apiClient.post('/generate/ocr', {
        imageUrl,
        type: selectedTool,
        question: selectedTool === 'vqa' ? question : undefined,
      })
      return response.data.data
    },
    onSuccess: (data) => {
      const jobId = data.jobId || generateId()
      addJob({
        id: jobId,
        type: 'image_to_text',
        status: 'pending',
        prompt: selectedTool === 'vqa' ? `VQA: ${question}` : `${selectedTool.toUpperCase()} Analysis`,
        model: 'florence2',
        creditCost: OCR_CREDIT_COST,
        createdAt: new Date().toISOString(),
      })
      toast.success('Image analysis job queued!')
    },
    onError: () => toast.error('Failed to start image analysis'),
  })

  const canAnalyze = !!imageUrl && !isUploading && (selectedTool !== 'vqa' || question.trim().length > 0)
  const hasCredits = (credits?.credits ?? 0) >= OCR_CREDIT_COST

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Image to Text</h2>
        <p className="text-gray-400 text-sm mt-1">Extract texts and analyze objects in images</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Left Side: Controls */}
        <div className="space-y-5">
          {/* Tool Selection */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-4">Analysis Tool</h3>
            <div className="flex flex-wrap gap-2">
              {ANALYSIS_TOOLS.map((tool) => (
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
            <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-violet-400" />
              Source Image
            </h3>
            <FileUpload
              onFile={handleFile}
              onRemove={() => { setImageUrl(null); setAnalysisResult(null) }}
              preview={imageUrl}
              isUploading={isUploading}
              uploadProgress={progress}
              label="Drop image here to analyze"
              description="JPG, PNG, WebP up to 10MB"
            />
          </div>

          {/* VQA Question Input */}
          {selectedTool === 'vqa' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5"
            >
              <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-cyan-400" />
                Ask a Question
              </h3>
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What is written on the sign? / What color is the shirt?"
                className="w-full bg-white/[0.05] border border-white/[0.1] rounded-xl px-4 py-3 text-white placeholder:text-gray-600 text-sm focus:outline-none focus:border-purple-500/50 transition-all"
              />
            </motion.div>
          )}

          {/* Submit Button */}
          <motion.button
            whileHover={{ scale: canAnalyze ? 1.01 : 1 }}
            whileTap={{ scale: canAnalyze ? 0.99 : 1 }}
            onClick={() => canAnalyze && analyzeMutation.mutate()}
            disabled={!canAnalyze || analyzeMutation.isPending || !hasCredits}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-purple-500/25"
          >
            {analyzeMutation.isPending ? (
              <><RefreshCw className="w-5 h-5 animate-spin" />Analyzing Image...</>
            ) : (
              <>
                <Eye className="w-5 h-5" />
                Run Analysis
                <div className="flex items-center gap-1 ml-1 bg-white/20 rounded-lg px-2 py-0.5 text-sm">
                  <Zap className="w-3 h-3 text-amber-300" />
                  {OCR_CREDIT_COST}
                </div>
              </>
            )}
          </motion.button>
          {!hasCredits && canAnalyze && (
            <p className="text-xs text-red-400 text-center mt-2 flex items-center justify-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Insufficient credits. Image Analysis requires {OCR_CREDIT_COST} credit.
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
