export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  role: 'user' | 'admin'
  plan: 'free' | 'pro' | 'enterprise'
  credits: number
  creditsTotal: number
  emailVerified: boolean
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: string
  name: string
  description?: string
  userId: string
  assetCount: number
  thumbnail?: string
  createdAt: string
  updatedAt: string
}

export interface Asset {
  id: string
  projectId?: string
  userId: string
  type: 'IMAGE' | 'VIDEO' | 'AUDIO' | 'DOCUMENT'
  url: string
  thumbnailUrl?: string
  filename: string
  fileSize: number
  name?: string
  size?: number
  mimeType: string
  width?: number
  height?: number
  duration?: number
  metadata?: Record<string, unknown>
  isFavorite: boolean
  tags: string[]
  createdAt: string
  updatedAt: string
}

export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled'

export interface Generation {
  id: string
  userId: string
  type: 'text_to_image' | 'image_to_image' | 'face_swap' | 'image_to_video' | 'image_to_text'
  status: JobStatus
  prompt?: string
  negativePrompt?: string
  model: string
  parameters: Record<string, unknown>
  inputAssets?: string[]
  outputAssets?: Asset[]
  creditCost: number
  progress?: number
  estimatedTime?: number
  error?: string
  createdAt: string
  updatedAt: string
  completedAt?: string
}

export interface FaceSwapJob {
  id: string
  userId: string
  status: JobStatus
  sourceImageUrl: string
  targetImageUrl: string
  resultImageUrl?: string
  model: string
  options: {
    faceRestoration: boolean
    enhancementLevel: number
  }
  creditCost: number
  progress?: number
  error?: string
  createdAt: string
  updatedAt: string
}

export interface VideoJob {
  id: string
  userId: string
  status: JobStatus
  inputImageUrl: string
  outputVideoUrl?: string
  thumbnailUrl?: string
  model: string
  prompt?: string
  duration: number
  fps: number
  motionIntensity: number
  cameraMovement: string
  creditCost: number
  progress?: number
  error?: string
  createdAt: string
  updatedAt: string
}

export interface ImageJob {
  id: string
  userId: string
  status: JobStatus
  inputImageUrl?: string
  outputImageUrls?: string[]
  prompt: string
  negativePrompt?: string
  model: string
  parameters: {
    steps?: number
    guidanceScale?: number
    seed?: number
    batchSize?: number
    width?: number
    height?: number
    strength?: number
    quality?: 'standard' | 'hd'
  }
  creditCost: number
  progress?: number
  error?: string
  createdAt: string
  updatedAt: string
}

export interface OCRJob {
  id: string
  userId: string
  status: JobStatus
  inputImageUrl: string
  taskType: 'ocr' | 'caption' | 'object_detection' | 'scene_understanding' | 'vqa'
  model: string
  question?: string
  result?: {
    text?: string
    caption?: string
    objects?: Array<{ label: string; confidence: number; bbox?: number[] }>
    answer?: string
  }
  creditCost: number
  error?: string
  createdAt: string
  updatedAt: string
}

export interface Subscription {
  id: string
  userId: string
  plan: 'free' | 'pro' | 'enterprise'
  status: 'active' | 'cancelled' | 'past_due' | 'trialing'
  currentPeriodStart: string
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
  stripeSubscriptionId?: string
}

export interface CreditLedger {
  id: string
  userId: string
  amount: number
  type: 'credit' | 'debit'
  description: string
  referenceId?: string
  balance: number
  createdAt: string
}

export interface Notification {
  id: string
  userId: string
  type: 'generation_complete' | 'generation_failed' | 'credit_low' | 'system' | 'billing'
  title: string
  message: string
  read: boolean
  data?: Record<string, unknown>
  createdAt: string
}

export interface AIModel {
  id: string
  name: string
  displayName: string
  type: 'text_to_image' | 'image_to_image' | 'face_swap' | 'image_to_video' | 'image_to_text'
  provider: string
  description: string
  creditCost: number
  badge?: 'Fast' | 'Quality' | 'New' | 'Popular' | 'HD'
  isActive: boolean
  parameters?: Record<string, unknown>
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface DashboardStats {
  totalGenerations: number
  creditsUsed: number
  activeProjects: number
  generationsThisWeek: number
  generationsChange: number
  creditsChange: number
  projectsChange: number
  weeklyChange: number
}
