"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CreditCard,
  Zap,
  CheckCircle2,
  History,
  AlertCircle,
} from "lucide-react";
import {
  useCredits,
  useCreditHistory,
  CreditHistoryItem,
} from "@/hooks/use-credits";
import { formatDate } from "@/lib/utils";

export default function BillingPage() {
  const { data: credits, isLoading: creditsLoading } = useCredits();
  const [historyPage, setHistoryPage] = useState(1);
  const { data: history, isLoading: historyLoading } =
    useCreditHistory(historyPage);

  const usedPercentage = credits
    ? Math.min(
        100,
        Math.round(
          ((credits.creditsTotal - credits.credits) / credits.creditsTotal) *
            100,
        ),
      )
    : 0;

  const planName =
    credits?.plan === "pro"
      ? "Pro Plan"
      : credits?.plan === "enterprise"
        ? "Enterprise"
        : "Free Plan";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">
          Billing & Subscriptions
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          Manage your usage, plan, and credit transactions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Plan & Usage Metrics */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card: Current Plan */}
          <div className="bg-gradient-to-br from-violet-900/30 to-purple-900/20 border border-white/[0.08] rounded-xl p-6 relative overflow-hidden">
            <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none">
              <CreditCard className="w-64 h-64 text-white" />
            </div>

            <div className="flex justify-between items-start">
              <div>
                <span className="px-2.5 py-0.5 text-xs font-semibold bg-purple-500/20 text-purple-300 rounded-full border border-purple-500/30 uppercase tracking-wider">
                  Current Tier
                </span>
                <h3 className="text-3xl font-extrabold text-white mt-3">
                  {planName}
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  {credits?.plan === "free"
                    ? "Upgrade to Pro for more monthly credits and faster speeds"
                    : "You are currently on a premium membership tier"}
                </p>
              </div>
              <div className="text-right">
                <span className="block text-[10px] text-gray-500 uppercase tracking-widest">
                  Available Credits
                </span>
                <span className="text-4xl font-black text-white flex items-center gap-1.5 justify-end mt-1">
                  <Zap className="w-6 h-6 text-amber-300 fill-amber-300" />
                  {credits?.credits ?? 0}
                </span>
              </div>
            </div>

            {/* Progress Meter */}
            <div className="mt-8 space-y-2">
              <div className="flex justify-between text-xs font-medium text-gray-400">
                <span>Credit Usage ({credits?.credits ?? 0} remaining)</span>
                <span>{credits?.creditsTotal ?? 100} Total</span>
              </div>
              <div className="h-2 w-full bg-white/[0.05] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-purple-500 transition-all duration-500"
                  style={{ width: `${100 - usedPercentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Sub-cards for analytics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white/[0.04] border border-white/[0.08] p-5 rounded-xl">
              <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                Used Today
              </span>
              <p className="text-2xl font-bold text-white mt-1.5">
                {credits?.creditsUsedToday ?? 0} credits
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Reset at midnight (UTC)
              </p>
            </div>
            <div className="bg-white/[0.04] border border-white/[0.08] p-5 rounded-xl">
              <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                Used This Month
              </span>
              <p className="text-2xl font-bold text-white mt-1.5">
                {credits?.creditsUsedThisMonth ?? 0} credits
              </p>
              <p className="text-xs text-gray-600 mt-1">Renewed monthly</p>
            </div>
          </div>

          {/* Credit Transaction History */}
          <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5 space-y-4">
            <h4 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
              <History className="w-4 h-4 text-purple-400" />
              Transaction History
            </h4>

            {historyLoading ? (
              <div className="text-center text-xs text-gray-600 py-8">
                Loading history...
              </div>
            ) : !history || history.data.length === 0 ? (
              <div className="text-center text-xs text-gray-600 py-8">
                No transaction logs available
              </div>
            ) : (
              <div className="divide-y divide-white/[0.05]">
                {history.data.map((tx: CreditHistoryItem) => {
                  const isUsage = tx.type === "USAGE";
                  return (
                    <div
                      key={tx.id}
                      className="flex justify-between items-center py-3.5"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">
                          {tx.reason}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {formatDate(tx.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`text-sm font-bold ${isUsage ? "text-red-400" : "text-emerald-400"}`}
                      >
                        {isUsage ? "-" : "+"}
                        {Math.abs(tx.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* History Pagination */}
            {history?.meta && history.meta.totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 pt-2 border-t border-white/[0.05]">
                <button
                  disabled={historyPage === 1}
                  onClick={() => setHistoryPage((p) => p - 1)}
                  className="px-3 py-1 bg-white/[0.04] text-xs text-gray-300 rounded hover:bg-white/[0.08] disabled:opacity-40"
                >
                  Prev
                </button>
                <span className="text-xs text-gray-500">
                  {historyPage} / {history.meta.totalPages}
                </span>
                <button
                  disabled={historyPage === history.meta.totalPages}
                  onClick={() => setHistoryPage((p) => p + 1)}
                  className="px-3 py-1 bg-white/[0.04] text-xs text-gray-300 rounded hover:bg-white/[0.08] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Pricing Cards (Upgrade Promo) */}
        <div className="space-y-4">
          <div className="bg-white/[0.04] border border-white/[0.08] p-5 rounded-xl space-y-4">
            <h4 className="text-sm font-semibold text-gray-300">
              Upgrade Membership
            </h4>

            {/* Pro tier promo */}
            <div className="border border-purple-500/30 bg-purple-500/[0.02] p-4 rounded-lg space-y-3">
              <span className="px-2 py-0.5 text-[9px] font-bold bg-purple-600 text-white rounded uppercase tracking-wider">
                Popular
              </span>
              <h5 className="text-lg font-bold text-white">Pro Creator</h5>
              <p className="text-xs text-gray-400 leading-relaxed">
                Unlock 1,000 monthly credits, high-speed priority servers, and
                access to CogVideoX/Flux.1 Dev models.
              </p>
              <div className="flex items-baseline gap-1 pt-1">
                <span className="text-2xl font-black text-white">$29</span>
                <span className="text-xs text-gray-500">/ month</span>
              </div>
              <button className="w-full py-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-lg text-xs font-semibold transition-all">
                Subscribe Now
              </button>
            </div>

            {/* Enterprise tier promo */}
            <div className="border border-white/[0.08] bg-white/[0.02] p-4 rounded-lg space-y-3">
              <h5 className="text-lg font-bold text-white">Enterprise</h5>
              <p className="text-xs text-gray-400 leading-relaxed">
                Unlimited generations, dedicated ComfyUI integration, face
                fusion custom models, and audit logs.
              </p>
              <div className="flex items-baseline gap-1 pt-1">
                <span className="text-2xl font-black text-white">$99</span>
                <span className="text-xs text-gray-500">/ month</span>
              </div>
              <button className="w-full py-2 bg-white/[0.05] hover:bg-white/[0.08] border border-white/[0.1] text-white rounded-lg text-xs font-semibold transition-all">
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
