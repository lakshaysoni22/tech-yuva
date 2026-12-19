import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { EventItem } from "../types";
import { FALLBACK_EVENTS, splitEvents } from "./content";

export interface CmsData {
  siteSettings?: any; heroContent?: any; founderContent?: any;
  aboutCards?: any[]; offerings?: any[]; gallery?: any[];
  sponsors?: any[]; testimonials?: any[]; announcements?: any[];
}

/** Same query keys the admin console already reads/writes. */
export function useCms() {
  return useQuery<CmsData | null>({
    queryKey: ["cmsData"],
    queryFn: async () => {
      const res = await fetch("/api/cms/homepage");
      if (res.status === 503) return null;
      return res.ok ? await res.json() : null;
    },
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
    retry: false,
  });
}

export function useEvents() {
  const q = useQuery<EventItem[]>({
    queryKey: ["events"],
    queryFn: async () => {
      const res = await fetch("/api/events");
      if (res.status === 503) return FALLBACK_EVENTS;
      if (!res.ok) throw new Error("events");
      return await res.json();
    },
    staleTime: 60_000,
    gcTime: 10 * 60_000,
    retry: 1,
  });

  // The database is the source of truth. Static data is only a safety net
  // for when the API is down or the table is empty, so deleting an event in
  // the CMS never makes it reappear.
  const events = useMemo<EventItem[]>(() => {
    const db = q.data;
    return Array.isArray(db) && db.length > 0 ? db : FALLBACK_EVENTS;
  }, [q.data]);

  const split = useMemo(() => splitEvents(events), [events]);
  return { events, ...split, isLoading: q.isLoading };
}

/** Admin only — the endpoint requires an admin token. */
export function useRegistrations(enabled: boolean) {
  return useQuery<any[]>({
    queryKey: ["registrations"],
    enabled,
    queryFn: async () => {
      const res = await fetch("/api/registrations");
      return res.ok ? await res.json() : [];
    },
    initialData: [],
  });
}

export function useRefreshAll() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries();
}
