"use client";

import { useMemo } from "react";
import { useGetWeddingTemplatesQuery } from "@/app/services/api";
import { getTemplateBySlug } from "@/app/data/wedding-templates";
import { toTemplateDefinition } from "./customization";
import type { TemplateDefinition, TemplateTier } from "@/app/types/wedding.types";

export interface LibraryTemplate {
  /** The backend template drawn with its design (backend id, name, banners, tier) */
  template: TemplateDefinition;
  /** The website design file with the same slug */
  design: TemplateDefinition;
}

/**
 * Active templates from GET /templates, each joined to the website design with the same slug.
 * Templates with no design on the website yet are left out, since there's nothing to draw.
 */
export function useWeddingTemplates(tier: "All" | TemplateTier = "All") {
  const query = useGetWeddingTemplatesQuery(tier === "All" ? undefined : { isPremium: tier === "Premium" });

  const templates = useMemo<LibraryTemplate[]>(
    () =>
      (query.data ?? []).flatMap((api) => {
        const design = getTemplateBySlug(api.slug);
        return design ? [{ template: toTemplateDefinition(design, api), design }] : [];
      }),
    [query.data]
  );

  return {
    templates,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  };
}
