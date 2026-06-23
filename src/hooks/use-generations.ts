"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useGenerationStore } from "@/stores/generation.store";
import apiClient from "@/lib/api-client";
import { Generation } from "@/types";

export function useGenerations(page = 1, limit = 20) {
  return useQuery({
    queryKey: ["generations", page, limit],
    queryFn: async () => {
      const response = await apiClient.get("/generations", {
        params: { page, limit },
      });
      return response.data.data as {
        data: Generation[];
        total: number;
        page: number;
        totalPages: number;
      };
    },
    staleTime: 30_000,
  });
}

export function useJobStatus(jobId: string | null, enabled = true) {
  const { updateJob } = useGenerationStore();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["job", jobId],
    queryFn: async () => {
      if (!jobId) return null;
      const response = await apiClient.get(`/generations/${jobId}`);
      return response.data.data as Generation;
    },
    enabled: !!jobId && enabled,
    refetchInterval: (data) => {
      const job = data.state.data;
      if (!job) return false;
      if (
        job.status === "completed" ||
        job.status === "failed" ||
        job.status === "cancelled"
      ) {
        return false;
      }
      return 2000;
    },
  });

  useEffect(() => {
    if (query.data && jobId) {
      updateJob(jobId, {
        status: query.data.status,
        progress: query.data.progress,
        outputUrls: query.data.outputAssets?.map((a) => a.url),
        error: query.data.error,
      });

      if (query.data.status === "completed" || query.data.status === "failed") {
        queryClient.invalidateQueries({ queryKey: ["generations"] });
        queryClient.invalidateQueries({ queryKey: ["credits"] });
        queryClient.invalidateQueries({ queryKey: ["library"] });
      }
    }
  }, [query.data, jobId, updateJob, queryClient]);

  return query;
}

export function usePollingJobs() {
  const { activeJobs } = useGenerationStore();
  const pendingJobs = activeJobs.filter(
    (j) => j.status === "pending" || j.status === "processing",
  );
  return pendingJobs;
}

export function useActiveJobPolling(jobIds: string[]) {
  const { updateJob } = useGenerationStore();
  const queryClient = useQueryClient();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const jobIdsKey = jobIds.join(",");

  useEffect(() => {
    const ids = jobIdsKey ? jobIdsKey.split(",") : [];
    if (ids.length === 0) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    const poll = async () => {
      for (const jobId of ids) {
        try {
          const response = await apiClient.get(`/generations/${jobId}`);
          const job = response.data.data as Generation;
          updateJob(jobId, {
            status: job.status,
            progress: job.progress,
            outputUrls: job.outputAssets?.map((a) => a.url),
            error: job.error,
          });

          if (job.status === "completed" || job.status === "failed") {
            queryClient.invalidateQueries({ queryKey: ["generations"] });
            queryClient.invalidateQueries({ queryKey: ["credits"] });
            queryClient.invalidateQueries({ queryKey: ["library"] });
          }
        } catch {
          // ignore polling errors
        }
      }
    };

    poll();
    intervalRef.current = setInterval(poll, 3000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [jobIdsKey, updateJob, queryClient]);
}
