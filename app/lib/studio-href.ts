/** Couples can have this many wedding websites (only 1 published at a time). Planners have no limit. */
export const COUPLE_WEDDING_LIMIT = 2;

/**
 * The studio for one wedding, or for a new wedding on a template when weddingId is left out.
 * Planners can have many weddings, several on the same template.
 */
export function studioHref(templateId: string, weddingId?: string | null) {
  const base = `/dashboard/templates/${encodeURIComponent(templateId)}/edit`;
  return weddingId ? `${base}?wedding=${encodeURIComponent(weddingId)}` : base;
}
