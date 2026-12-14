"use client";

import { useMemo } from "react";
import { EVENTS } from "@/app/data/dashboard";
import { useGetMyWeddingsQuery } from "@/app/services/api";
import type { ApiWedding } from "@/app/types/wedding-api.types";
import { useDashboard } from "./DashboardContext";

export interface EventOption {
  id: string;
  label: string;
}

/** "Tobi & Sarah wedding website", or the template's name while the names are still empty */
function weddingLabel(wedding: ApiWedding) {
  const names = wedding.coupleDisplayNames?.trim();
  const base = names ? `${names} wedding website` : `${wedding.template.name} wedding website`;
  return wedding.publishStatus === "published" ? base : `${base} (draft)`;
}

/**
 * What a wishlist or guest list can be attached to: the user's saved wedding websites
 * (GET /me/weddings) and, for planners, their events. A previous choice stays listed even
 * if its website was removed, under the label it was saved with.
 */
export function useEventOptions(current?: { id?: string; label?: string }): EventOption[] {
  const { role } = useDashboard();
  // Vendors don't have wedding websites
  const { data: weddings } = useGetMyWeddingsQuery(undefined, { skip: role === "vendor" });

  return useMemo(() => {
    const sites = [...(weddings ?? [])]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((w) => ({ id: `wedding:${w.id}`, label: weddingLabel(w) }));
    const events = role === "planner" ? EVENTS.map((e) => ({ id: `event:${e.id}`, label: e.name })) : [];
    const all = [...sites, ...events];
    if (current?.id && !all.some((o) => o.id === current.id)) all.unshift({ id: current.id, label: current.label ?? "Previous event" });
    return all;
  }, [weddings, role, current?.id, current?.label]);
}
