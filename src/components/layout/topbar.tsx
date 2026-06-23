"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Menu, Search, Bell, ChevronDown } from "lucide-react";
import { useUIStore } from "@/stores/ui.store";
import { useAuthStore } from "@/stores/auth.store";
import { useNotifications } from "@/hooks/use-notifications";
import { useAuth } from "@/hooks/use-auth";
import { getInitials } from "@/lib/utils";
import { useState } from "react";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/projects": "Projects",
  "/dashboard/generate-image": "Generate Image",
  "/dashboard/image-editor": "Image Editor",
  "/dashboard/face-swap": "Face Swap",
  "/dashboard/image-to-video": "Image to Video",
  "/dashboard/image-to-text": "Image to Text",
  "/dashboard/library": "Library",
  "/dashboard/settings": "Settings",
  "/dashboard/billing": "Billing",
  "/dashboard/admin": "Admin",
};

export function TopBar() {
  const pathname = usePathname();
  const { toggleMobileMenu } = useUIStore();
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const pageTitle = pageTitles[pathname] || "FusionFrame";

  return (
    <header className="h-16 border-b border-white/[0.06] bg-[#0d0d15]/80 backdrop-blur-xl flex items-center px-4 lg:px-6 gap-4 flex-shrink-0 relative z-30">
      {/* Mobile menu toggle */}
      <button
        onClick={toggleMobileMenu}
        className="lg:hidden p-2 text-gray-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-all"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Page title */}
      <div className="flex-1">
        <h1 className="text-lg font-semibold text-white">{pageTitle}</h1>
      </div>

      {/* Search - desktop */}
      <div className="hidden md:flex items-center gap-2 bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 w-64 focus-within:border-purple-500/50 transition-all">
        <Search className="w-4 h-4 text-gray-500 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search..."
          className="bg-transparent text-sm text-white placeholder:text-gray-600 focus:outline-none flex-1"
        />
      </div>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => setNotifOpen(!notifOpen)}
          className="relative p-2 text-gray-400 hover:text-white hover:bg-white/[0.06] rounded-xl transition-all"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </motion.span>
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-full mt-2 w-80 bg-[#141420] border border-white/[0.1] rounded-xl shadow-2xl overflow-hidden z-50">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08]">
              <span className="font-semibold text-white text-sm">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="text-xs text-purple-400">
                  {unreadCount} unread
                </span>
              )}
            </div>
            <div className="p-4 text-center text-sm text-gray-500">
              No new notifications
            </div>
          </div>
        )}
      </div>

      {/* User menu */}
      <div className="relative">
        <button
          onClick={() => setUserMenuOpen(!userMenuOpen)}
          className="flex items-center gap-2 p-1.5 hover:bg-white/[0.06] rounded-xl transition-all"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center text-sm font-semibold text-white">
            {getInitials(user?.name || "U")}
          </div>
          <ChevronDown className="w-4 h-4 text-gray-400 hidden md:block" />
        </button>

        {userMenuOpen && (
          <div className="absolute right-0 top-full mt-2 w-48 bg-[#141420] border border-white/[0.1] rounded-xl shadow-2xl overflow-hidden z-50">
            <div className="px-4 py-3 border-b border-white/[0.08]">
              <p className="text-sm font-medium text-white">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
            <div className="p-1">
              {[
                { label: "Settings", href: "/dashboard/settings" },
                { label: "Billing", href: "/dashboard/billing" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/[0.06] rounded-lg transition-all"
                >
                  {item.label}
                </Link>
              ))}
              <button
                onClick={() => {
                  setUserMenuOpen(false);
                  logout();
                }}
                className="w-full text-left px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/[0.08] rounded-lg transition-all mt-1"
              >
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Backdrop for menus */}
      {(userMenuOpen || notifOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setUserMenuOpen(false);
            setNotifOpen(false);
          }}
        />
      )}
    </header>
  );
}
