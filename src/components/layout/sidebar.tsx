'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, FolderOpen, Sparkles, Wand2, Users, Video,
  FileText, Image, Settings, CreditCard, Shield, LogOut,
  ChevronLeft, ChevronRight, Zap
} from 'lucide-react'
import { useUIStore } from '@/stores/ui.store'
import { useAuthStore } from '@/stores/auth.store'
import { useAuth } from '@/hooks/use-auth'
import { useCredits } from '@/hooks/use-credits'
import { getInitials } from '@/lib/utils'
import { CreditMeter } from '@/components/shared/credit-meter'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/projects', label: 'Projects', icon: FolderOpen },
  { type: 'separator', label: 'Create' },
  { href: '/dashboard/generate-image', label: 'Generate Image', icon: Sparkles },
  { href: '/dashboard/image-editor', label: 'Image Editor', icon: Wand2 },
  { href: '/dashboard/face-swap', label: 'Face Swap', icon: Users },
  { href: '/dashboard/image-to-video', label: 'Image to Video', icon: Video },
  { href: '/dashboard/image-to-text', label: 'Image to Text', icon: FileText },
  { type: 'separator', label: 'Manage' },
  { href: '/dashboard/library', label: 'Library', icon: Image },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
  { href: '/dashboard/billing', label: 'Billing', icon: CreditCard },
]

const adminItem = { href: '/dashboard/admin', label: 'Admin', icon: Shield }

export function Sidebar() {
  const pathname = usePathname()
  const { sidebarCollapsed, setSidebarCollapsed } = useUIStore()
  const { user } = useAuthStore()
  const { logout } = useAuth()
  const { data: credits } = useCredits()

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard'
    return pathname.startsWith(href)
  }

  const allNavItems = user?.role === 'admin' ? [...navItems, { type: 'separator', label: 'Admin' }, adminItem] : navItems

  return (
    <div className={`h-full flex flex-col bg-[#0d0d15] border-r border-white/[0.06] transition-all duration-300 ${sidebarCollapsed ? 'w-[68px]' : 'w-[240px]'}`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-white/[0.06] flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30 flex-shrink-0">
          <Zap className="w-4 h-4 text-white" />
        </div>
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="text-lg font-bold text-white overflow-hidden whitespace-nowrap"
            >
              FusionFrame
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
        {allNavItems.map((item, i) => {
          if ('type' in item && item.type === 'separator') {
            return (
              <div key={`sep-${i}`} className="pt-4 pb-1.5 px-2">
                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-[10px] font-semibold text-gray-600 uppercase tracking-widest"
                    >
                      {item.label}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            )
          }

          const Icon = item.icon!
          const active = isActive(item.href!)

          return (
            <Link key={item.href} href={item.href!}>
              <div
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 cursor-pointer group relative ${
                  active
                    ? 'bg-gradient-to-r from-violet-600/20 to-purple-600/10 text-white border border-violet-500/20'
                    : 'text-gray-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-violet-400' : ''}`} />
                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      className="text-sm font-medium overflow-hidden whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-violet-500 rounded-full" />
                )}
                {/* Tooltip for collapsed state */}
                {sidebarCollapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 rounded-md text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                    {item.label}
                  </div>
                )}
              </div>
            </Link>
          )
        })}
      </nav>

      {/* Credit Meter */}
      {!sidebarCollapsed && credits && (
        <div className="px-3 pb-3">
          <CreditMeter
            credits={credits.credits}
            creditsTotal={credits.creditsTotal}
          />
        </div>
      )}

      {/* User section */}
      <div className="border-t border-white/[0.06] p-3 flex-shrink-0">
        <div className={`flex items-center gap-3 ${sidebarCollapsed ? 'flex-col' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center text-sm font-semibold text-white flex-shrink-0">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              getInitials(user?.name || 'U')
            )}
          </div>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="flex-1 min-w-0 overflow-hidden"
              >
                <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 truncate capitalize">{user?.plan} plan</p>
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={logout}
                className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="absolute -right-3 top-20 w-6 h-6 bg-gray-800 border border-white/[0.1] rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-all shadow-lg z-10"
      >
        {sidebarCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>
    </div>
  )
}
