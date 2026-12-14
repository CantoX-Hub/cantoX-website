import { getErrorCode } from "@/app/services/baseQuery";
import type { ApiWedding } from "@/app/types/wedding-api.types";

/**
 * Why a wedding can't be edited:
 *   expired: the plan behind it ran out (entitlementStatus "expired" / ENTITLEMENT_EXPIRED).
 *            Edits and template changes are off; the site itself is not deleted.
 *   viewer:  the user was given read-only access (VIEWER_READ_ONLY). The API has no field for
 *            this, so it's only known once a write is refused.
 */
export type WeddingLock = "expired" | "viewer";

export const lockFromWedding = (wedding: Pick<ApiWedding, "entitlementStatus"> | null | undefined): WeddingLock | null =>
  wedding?.entitlementStatus === "expired" ? "expired" : null;

export function lockFromError(error: unknown): WeddingLock | null {
  switch (getErrorCode(error)) {
    case "ENTITLEMENT_EXPIRED":
      return "expired";
    case "VIEWER_READ_ONLY":
      return "viewer";
  }
  return null;
}

export const UPGRADE_HREF = "/pricing";

export const LOCK_COPY: Record<WeddingLock, { title: string; text: string; error: string }> = {
  expired: {
    title: "Your plan has expired",
    text: "You can look through this website, but edits and template changes are turned off until you renew.",
    error: "Your plan has expired, so changes are turned off. Renew your plan to keep editing.",
  },
  viewer: {
    title: "You have view-only access",
    text: "You can look through this website, but only its owner or an editor can make changes.",
    error: "You have view-only access to this wedding, so you can't make changes.",
  },
};
