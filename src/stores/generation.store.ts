import { create } from 'zustand'
import { Generation } from '@/types'

interface ActiveJob {
  id: string
  type: string
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled'
  progress?: number
  prompt?: string
  model?: string
  creditCost?: number
  outputUrls?: string[]
  error?: string
  createdAt: string
}

interface GenerationState {
  activeJobs: ActiveJob[]
  recentGenerations: Generation[]
}

interface GenerationActions {
  addJob: (job: ActiveJob) => void
  updateJob: (id: string, updates: Partial<ActiveJob>) => void
  removeJob: (id: string) => void
  setRecentGenerations: (generations: Generation[]) => void
  clearCompleted: () => void
}

export const useGenerationStore = create<GenerationState & GenerationActions>((set) => ({
  activeJobs: [],
  recentGenerations: [],

  addJob: (job) =>
    set((state) => ({
      activeJobs: [job, ...state.activeJobs],
    })),

  updateJob: (id, updates) =>
    set((state) => ({
      activeJobs: state.activeJobs.map((job) =>
        job.id === id ? { ...job, ...updates } : job
      ),
    })),

  removeJob: (id) =>
    set((state) => ({
      activeJobs: state.activeJobs.filter((job) => job.id !== id),
    })),

  setRecentGenerations: (generations) => set({ recentGenerations: generations }),

  clearCompleted: () =>
    set((state) => ({
      activeJobs: state.activeJobs.filter(
        (job) => job.status !== 'completed' && job.status !== 'failed'
      ),
    })),
}))
