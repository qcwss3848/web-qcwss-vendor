export const queryKeys = {
  dashboard: {
    all: ["dashboard"] as const,
    summary: () => [...queryKeys.dashboard.all, "summary"] as const,
  },
  scans: {
    all: ["scans"] as const,
    lists: () => [...queryKeys.scans.all, "list"] as const,
    list: (filters?: Record<string, unknown>) => [...queryKeys.scans.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.scans.all, "detail"] as const,
    detail: (scanId: string) => [...queryKeys.scans.details(), scanId] as const,
  },
};
