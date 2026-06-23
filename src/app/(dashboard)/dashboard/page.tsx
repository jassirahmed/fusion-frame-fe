"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Sparkles,
  Wand2,
  Users,
  Video,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Zap,
  Clock,
  TrendingUp,
  Activity,
} from "lucide-react";
import { StatsCard } from "@/components/shared/stats-card";
import { SkeletonStatsRow } from "@/components/shared/skeleton-loader";
import { useAuthStore } from "@/stores/auth.store";
import apiClient from "@/lib/api-client";
import { getGreeting, formatRelativeDate } from "@/lib/utils";
import { Generation, DashboardStats } from "@/types";

const quickActions = [
  {
    href: "/dashboard/generate-image",
    icon: Sparkles,
    label: "Generate Image",
    description: "Text to stunning visuals",
    gradient: "from-violet-600 to-purple-600",
    glow: "shadow-purple-500/20",
  },
  {
    href: "/dashboard/image-editor",
    icon: Wand2,
    label: "Image Editor",
    description: "Style transfer & editing",
    gradient: "from-blue-600 to-cyan-600",
    glow: "shadow-blue-500/20",
  },
  {
    href: "/dashboard/face-swap",
    icon: Users,
    label: "Face Swap",
    description: "Realistic face replacement",
    gradient: "from-emerald-600 to-teal-600",
    glow: "shadow-emerald-500/20",
  },
  {
    href: "/dashboard/image-to-video",
    icon: Video,
    label: "Image to Video",
    description: "Animate your images",
    gradient: "from-orange-600 to-rose-600",
    glow: "shadow-orange-500/20",
  },
  {
    href: "/dashboard/image-to-text",
    icon: FileText,
    label: "Image to Text",
    description: "OCR & visual analysis",
    gradient: "from-pink-600 to-violet-600",
    glow: "shadow-pink-500/20",
  },
  {
    href: "/dashboard/library",
    icon: ImageIcon,
    label: "My Library",
    description: "All your creations",
    gradient: "from-amber-600 to-orange-600",
    glow: "shadow-amber-500/20",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const response = await apiClient.get("/dashboard/stats");
      return response.data.data as DashboardStats;
    },
    staleTime: 60_000,
  });

  const { data: recentGenerations, isLoading: genLoading } = useQuery({
    queryKey: ["recent-generations"],
    queryFn: async () => {
      const response = await apiClient.get("/generations", {
        params: { limit: 8 },
      });
      return response.data.data.data as Generation[];
    },
    staleTime: 30_000,
  });

  const greeting = getGreeting();

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Welcome Banner */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-900/40 via-purple-900/20 to-blue-900/30 border border-white/[0.08] p-8"
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(at 70% 30%, hsla(262,76%,45%,0.5) 0px, transparent 60%)",
          }}
        />
        <div className="relative z-10">
          <p className="text-gray-400 text-sm mb-1">{greeting} 👋</p>
          <h2 className="text-3xl font-bold text-white mb-2">
            {user?.name || "Creator"}
          </h2>
          <p className="text-gray-400">
            Ready to create something amazing today?
          </p>
          <div className="flex items-center gap-3 mt-6">
            <Link href="/dashboard/generate-image">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-purple-500/25 text-sm"
              >
                <Sparkles className="w-4 h-4" />
                Start Creating
              </motion.button>
            </Link>
            <Link href="/dashboard/library">
              <button className="flex items-center gap-2 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-gray-300 hover:text-white font-medium px-5 py-2.5 rounded-xl transition-all text-sm">
                <ImageIcon className="w-4 h-4" />
                View Library
              </button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Stats Row */}
      <motion.div variants={itemVariants}>
        {statsLoading ? (
          <SkeletonStatsRow />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              icon={Sparkles}
              label="Total Generations"
              value={stats?.totalGenerations ?? 0}
              change={stats?.generationsChange}
              gradient="from-violet-600 to-purple-600"
              delay={0}
            />
            <StatsCard
              icon={Zap}
              label="Credits Used"
              value={stats?.creditsUsed ?? 0}
              change={stats?.creditsChange}
              gradient="from-amber-500 to-orange-500"
              delay={100}
            />
            <StatsCard
              icon={LayoutDashboard}
              label="Active Projects"
              value={stats?.activeProjects ?? 0}
              change={stats?.projectsChange}
              gradient="from-blue-600 to-cyan-600"
              delay={200}
            />
            <StatsCard
              icon={TrendingUp}
              label="This Week"
              value={stats?.generationsThisWeek ?? 0}
              change={stats?.weeklyChange}
              gradient="from-emerald-600 to-teal-600"
              delay={300}
            />
          </div>
        )}
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={itemVariants}>
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map((action, i) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} href={action.href}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="group bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] hover:border-white/[0.14] rounded-xl p-4 cursor-pointer transition-all duration-200"
                >
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center mb-3 shadow-lg ${action.glow} group-hover:scale-110 transition-transform duration-200`}
                  >
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-sm font-semibold text-white leading-tight mb-0.5">
                    {action.label}
                  </p>
                  <p className="text-xs text-gray-500 leading-snug">
                    {action.description}
                  </p>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </motion.div>

      {/* Recent Generations */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">
            Recent Generations
          </h3>
          <Link
            href="/dashboard/library"
            className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
          >
            View all →
          </Link>
        </div>

        {genLoading ? (
          <div className="flex gap-4 overflow-x-auto pb-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex-shrink-0 w-44 h-44 rounded-xl bg-white/[0.04] border border-white/[0.06] shimmer"
              />
            ))}
          </div>
        ) : recentGenerations && recentGenerations.length > 0 ? (
          <div className="flex gap-4 overflow-x-auto pb-2">
            {recentGenerations.map((gen, i) => (
              <motion.div
                key={gen.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex-shrink-0 w-44 relative group cursor-pointer"
              >
                <div className="w-44 h-44 rounded-xl overflow-hidden bg-white/[0.04] border border-white/[0.08]">
                  {gen.outputAssets?.[0]?.url ? (
                    <img
                      src={gen.outputAssets[0].url}
                      alt={gen.prompt || "Generation"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-full h-full bg-gradient-to-br from-violet-900/30 to-purple-900/20 flex items-center justify-center`}
                    >
                      <Sparkles className="w-8 h-8 text-purple-500/50" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex flex-col justify-end p-3">
                    <p className="text-xs text-white font-medium truncate mb-1">
                      {gen.prompt?.slice(0, 50) || "Generation"}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {formatRelativeDate(gen.createdAt)}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white/[0.02] border border-white/[0.06] rounded-xl">
            <Sparkles className="w-8 h-8 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No generations yet</p>
            <Link href="/dashboard/generate-image">
              <button className="mt-4 text-sm text-purple-400 hover:text-purple-300 transition-colors">
                Create your first image →
              </button>
            </Link>
          </div>
        )}
      </motion.div>

      {/* Activity Feed */}
      <motion.div variants={itemVariants}>
        <h3 className="text-lg font-semibold text-white mb-4">
          Recent Activity
        </h3>
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl divide-y divide-white/[0.05]">
          {recentGenerations && recentGenerations.length > 0 ? (
            recentGenerations.slice(0, 5).map((gen) => (
              <div key={gen.id} className="flex items-center gap-4 p-4">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    gen.status === "completed"
                      ? "bg-emerald-500/15"
                      : gen.status === "failed"
                        ? "bg-red-500/15"
                        : "bg-purple-500/15"
                  }`}
                >
                  <Activity
                    className={`w-4 h-4 ${
                      gen.status === "completed"
                        ? "text-emerald-400"
                        : gen.status === "failed"
                          ? "text-red-400"
                          : "text-purple-400"
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">
                    {gen.type.replace(/_/g, " ")} · {gen.model}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {gen.prompt?.slice(0, 60) || "No prompt"}
                  </p>
                </div>
                <div className="flex-shrink-0 text-right">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      gen.status === "completed"
                        ? "text-emerald-400 bg-emerald-400/10"
                        : gen.status === "failed"
                          ? "text-red-400 bg-red-400/10"
                          : "text-amber-400 bg-amber-400/10"
                    }`}
                  >
                    {gen.status}
                  </span>
                  <p className="text-xs text-gray-600 mt-1 flex items-center gap-1 justify-end">
                    <Clock className="w-3 h-3" />
                    {formatRelativeDate(gen.createdAt)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-sm text-gray-500">
              No recent activity
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
