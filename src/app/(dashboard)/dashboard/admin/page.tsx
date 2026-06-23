'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Shield, Users, Database, Activity, Search, AlertTriangle, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import apiClient from '@/lib/api-client'
import { User } from '@/types'
import { formatDate } from '@/lib/utils'

export default function AdminDashboardPage() {
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)

  // Fetch users (admin only)
  const { data: usersData, isLoading: usersLoading, error } = useQuery({
    queryKey: ['admin-users', searchQuery, page],
    queryFn: async () => {
      const response = await apiClient.get('/users', {
        params: { page, limit: 10, search: searchQuery || undefined },
      })
      return response.data.data as { data: User[]; meta: { total: number; totalPages: number } }
    },
  })

  // Role Update Mutation
  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      await apiClient.patch(`/users/${userId}/role`, { role })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      toast.success('User role updated successfully!')
    },
    onError: () => toast.error('Failed to update user role'),
  })

  // Deactivate User Mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiClient.delete(`/users/${userId}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      toast.success('User account deactivated')
    },
    onError: () => toast.error('Failed to deactivate user account'),
  })

  const users = usersData?.data ?? []
  const meta = usersData?.meta

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-xl flex items-center gap-3 text-red-400">
        <AlertTriangle className="w-5 h-5 flex-shrink-0" />
        <div>
          <h4 className="font-semibold">Access Restricted</h4>
          <p className="text-xs mt-0.5">You do not have the required permissions to view this admin panel.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Shield className="w-6 h-6 text-purple-400" />
          Admin Operations Dashboard
        </h2>
        <p className="text-gray-400 text-sm mt-1">Monitor system resources, background queues, and manage accounts</p>
      </div>

      {/* Queue & System Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white/[0.04] border border-white/[0.08] p-5 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-500/10 text-purple-400 rounded-lg flex items-center justify-center">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Inference Queue</span>
            <p className="text-2xl font-bold text-white mt-0.5">Active</p>
          </div>
        </div>
        <div className="bg-white/[0.04] border border-white/[0.08] p-5 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 bg-cyan-500/10 text-cyan-400 rounded-lg flex items-center justify-center">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Redis Server</span>
            <p className="text-2xl font-bold text-white mt-0.5">Connected</p>
          </div>
        </div>
        <div className="bg-white/[0.04] border border-white/[0.08] p-5 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-lg flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Total Accounts</span>
            <p className="text-2xl font-bold text-white mt-0.5">{meta?.total ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Account Management section */}
      <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h3 className="text-sm font-semibold text-gray-300">Account Management</h3>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1) }}
              placeholder="Search user accounts..."
              className="w-full bg-white/[0.04] border border-white/[0.1] rounded-xl pl-10 pr-4 py-2 text-white placeholder:text-gray-600 text-sm focus:outline-none focus:border-purple-500/50"
            />
          </div>
        </div>

        {usersLoading ? (
          <div className="text-center py-8 text-xs text-gray-600">Loading user profiles...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-400">
              <thead className="bg-white/[0.02] text-xs text-gray-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Account Details</th>
                  <th className="px-4 py-3">Assigned Role</th>
                  <th className="px-4 py-3">Registered At</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {users.map((usr) => (
                  <tr key={usr.id} className="hover:bg-white/[0.01]">
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-white">{usr.name || 'Anonymous User'}</div>
                      <div className="text-xs text-gray-500">{usr.email}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={usr.role}
                        onChange={(e) => updateRoleMutation.mutate({ userId: usr.id, role: e.target.value })}
                        disabled={updateRoleMutation.isPending}
                        className="bg-white/[0.05] border border-white/[0.1] text-xs text-white rounded px-2.5 py-1 focus:outline-none focus:border-purple-500"
                      >
                        <option value="user" className="bg-slate-900">User</option>
                        <option value="admin" className="bg-slate-900">Admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {formatDate(usr.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => deleteUserMutation.mutate(usr.id)}
                        disabled={deleteUserMutation.isPending}
                        className="text-xs font-semibold text-red-400 hover:text-red-300"
                      >
                        Deactivate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* User List Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 pt-4 border-t border-white/[0.05]">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="px-3 py-1 bg-white/[0.04] text-xs text-gray-300 rounded hover:bg-white/[0.08] disabled:opacity-40"
            >
              Prev
            </button>
            <span className="text-xs text-gray-500">
              Page {page} of {meta.totalPages}
            </span>
            <button
              disabled={page === meta.totalPages}
              onClick={() => setPage(p => p + 1)}
              className="px-3 py-1 bg-white/[0.04] text-xs text-gray-300 rounded hover:bg-white/[0.08] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
