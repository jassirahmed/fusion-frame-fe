'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Settings, Save, Shield, Bell, Moon, Languages, Key, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import apiClient from '@/lib/api-client'

export default function SettingsPage() {
  const queryClient = useQueryClient()

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const response = await apiClient.get('/users/settings')
      return response.data.data
    },
  })

  const [emailNotifications, setEmailNotifications] = useState(true)
  const [pushNotifications, setPushNotifications] = useState(true)
  const [theme, setTheme] = useState('dark')
  const [language, setLanguage] = useState('en')
  const [defaultModel, setDefaultModel] = useState('flux-schnell')
  const [apiKey, setApiKey] = useState('')

  // Sync state once data loads
  useState(() => {
    if (settings) {
      setEmailNotifications(settings.emailNotifications)
      setPushNotifications(settings.pushNotifications)
      setTheme(settings.theme)
      setLanguage(settings.language)
      setDefaultModel(settings.defaultModel)
      setApiKey(settings.apiKey || '')
    }
  })

  const updateMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      await apiClient.patch('/users/settings', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
      toast.success('Settings updated!')
    },
    onError: () => toast.error('Failed to update settings'),
  })

  const handleSave = () => {
    updateMutation.mutate({
      emailNotifications,
      pushNotifications,
      theme,
      language,
      defaultModel,
      apiKey: apiKey || null,
    })
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <span className="text-gray-400 text-sm">Loading settings...</span>
      </div>
    )
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Settings</h2>
        <p className="text-gray-400 text-sm mt-1">Manage your account configurations and preferences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Navigation / Tabs Sidebar */}
        <div className="space-y-2">
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 space-y-1">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 bg-violet-600/20 text-white rounded-lg text-sm font-medium border border-violet-500/25">
              <Settings className="w-4 h-4 text-violet-400" />
              General Preferences
            </button>
          </div>
        </div>

        {/* Content Panel */}
        <div className="md:col-span-2 space-y-5">
          {/* AI Settings */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
              <Shield className="w-4 h-4 text-purple-400" />
              AI Defaults
            </h3>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Default Generation Model</label>
              <select
                value={defaultModel}
                onChange={(e) => setDefaultModel(e.target.value)}
                className="w-full bg-white/[0.05] border border-white/[0.1] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500/50"
              >
                <option value="flux-schnell" className="bg-slate-900">Flux.1 Schnell (Fast)</option>
                <option value="flux-dev" className="bg-slate-900">Flux.1 Dev (Quality)</option>
                <option value="sdxl" className="bg-slate-900">SDXL (Versatile)</option>
              </select>
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
              <Bell className="w-4 h-4 text-violet-400" />
              Notifications
            </h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">Email Notifications</p>
                <p className="text-xs text-gray-500">Receive emails for completed or failed jobs</p>
              </div>
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="w-10 h-5 accent-purple-500 cursor-pointer"
              />
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.05] pt-4">
              <div>
                <p className="text-sm font-medium text-white">In-App Push Notifications</p>
                <p className="text-xs text-gray-500">Show notification toasts for system events</p>
              </div>
              <input
                type="checkbox"
                checked={pushNotifications}
                onChange={(e) => setPushNotifications(e.target.checked)}
                className="w-10 h-5 accent-purple-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Theme & Localization */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
              <Moon className="w-4 h-4 text-cyan-400" />
              Theme & Localization
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 flex items-center gap-1">
                  <Moon className="w-3 h-3" /> Theme
                </label>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/[0.1] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500/50"
                >
                  <option value="dark" className="bg-slate-900">Dark Mode</option>
                  <option value="light" className="bg-slate-900">Light Mode</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5 flex items-center gap-1">
                  <Languages className="w-3 h-3" /> Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-white/[0.05] border border-white/[0.1] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500/50"
                >
                  <option value="en" className="bg-slate-900">English</option>
                  <option value="es" className="bg-slate-900">Español</option>
                  <option value="fr" className="bg-slate-900">Français</option>
                </select>
              </div>
            </div>
          </div>

          {/* API Key */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
              <Key className="w-4 h-4 text-amber-400" />
              API Key (for external integration)
            </h3>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="ff_live_..."
              className="w-full bg-white/[0.05] border border-white/[0.1] rounded-xl px-4 py-3 text-white placeholder:text-gray-600 text-sm focus:outline-none focus:border-purple-500/50 transition-all font-mono"
            />
          </div>

          {/* Save Button */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold px-5 py-3 rounded-xl transition-all shadow-lg shadow-purple-500/25 text-sm"
          >
            {updateMutation.isPending ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Configuration
          </motion.button>
        </div>
      </div>
    </div>
  )
}
