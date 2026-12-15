"use client";

import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, RefreshCw } from "lucide-react";
import { useConfirm } from "@/app/component/common/ConfirmProvider";
import { useRegenerateWeddingPreviewLinkMutation } from "@/app/services/api";
import { LOCK_COPY, lockFromError, type WeddingLock } from "@/app/lib/wedding-access";
import { getErrorMessage } from "@/app/services/baseQuery";
import type { ApiWedding } from "@/app/types/wedding-api.types";

export const previewPath = (token: string) => `/wedding/preview/${encodeURIComponent(token)}`;

/**
 * Private link to a draft (GET /weddings/preview/:token), for sharing before going live.
 * Resetting it (POST /weddings/:id/preview-link/regenerate) makes old links stop working.
 */
export default function PreviewLinkCard({
  wedding,
  dirty,
  readOnly = false,
  onUpdated,
  onLocked,
  onMessage,
}: {
  /** null until the first save */
  wedding: ApiWedding | null;
  /** Unsaved edits aren't in the preview yet */
  dirty: boolean;
  /** Expired plan or view-only access: the link can be copied but not created or reset */
  readOnly?: boolean;
  onUpdated: (wedding: ApiWedding) => void;
  /** Called when a reset is refused because the wedding is locked */
  onLocked?: (lock: WeddingLock) => void;
  onMessage: (text: string, tone?: "ok" | "error") => void;
}) {
  const confirm = useConfirm();
  const [regenerate, { isLoading }] = useRegenerateWeddingPreviewLinkMutation();
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const token = wedding?.previewToken;
  const url = token ? `${origin}${previewPath(token)}` : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      onMessage("Couldn't copy the link. Select it and copy it yourself.", "error");
    }
  };

  const reset = async () => {
    if (!wedding || isLoading) return;
    if (token) {
      const ok = await confirm({
        title: "Reset preview link",
        message: "Anyone with the old link won't be able to open it any more.",
        confirmLabel: "Reset link",
      });
      if (!ok) return;
    }
    try {
      onUpdated(await regenerate(wedding.id).unwrap());
      onMessage(token ? "New preview link ready. The old one no longer works." : "Preview link ready");
    } catch (e) {
      const lock = lockFromError(e);
      if (lock) onLocked?.(lock);
      onMessage(
        lock ? LOCK_COPY[lock].error : getErrorMessage(e, "We couldn't reset the preview link. Please try again."),
        "error"
      );
    }
  };

  return (
    <div className="mt-4 rounded-[6px] border border-[#E6E9EF] bg-[#F8F9FB] p-3">
      <p className="text-[12px] font-medium text-[#252A33]">Private preview link</p>

      {!wedding ? (
        <p className="mt-1 text-[12px] text-[#6B7280]">Save as draft to get a link you can share before going live.</p>
      ) : !token && readOnly ? (
        <p className="mt-1 text-[12px] text-[#6B7280]">No preview link has been created for this website.</p>
      ) : !token ? (
        <>
          <p className="mt-1 text-[12px] text-[#6B7280]">Share your draft with family before it goes live.</p>
          <button
            type="button"
            onClick={reset}
            disabled={isLoading}
            className="mt-2 h-8 rounded-[4px] bg-white px-3 text-[12px] font-semibold text-[#11151D] ring-1 ring-[#E2E6EB] hover:bg-[#F1F5F9] disabled:cursor-wait disabled:opacity-60"
          >
            {isLoading ? "Creating…" : "Create preview link"}
          </button>
        </>
      ) : (
        <>
          <p className="mt-1 text-[12px] text-[#6B7280]">
            Anyone with this link can see your site before it&apos;s live.
            {dirty && " It shows your last saved changes."}
          </p>
          <div className="mt-2 flex items-center gap-1.5">
            <input
              readOnly
              value={url}
              onFocus={(e) => e.currentTarget.select()}
              aria-label="Preview link"
              className="h-8 min-w-0 flex-1 rounded-[4px] border border-[#E5E7EB] bg-white px-2 text-[12px] text-[#11151D] outline-none focus:border-[#C99532]"
            />
            <button
              type="button"
              onClick={copy}
              aria-label={copied ? "Link copied" : "Copy preview link"}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-white text-[#11151D] ring-1 ring-[#E2E6EB] hover:bg-[#F1F5F9]"
            >
              {copied ? <Check className="h-4 w-4 text-[#1F7A33]" /> : <Copy className="h-4 w-4" />}
            </button>
            <a
              href={previewPath(token)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open preview in a new tab"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-white text-[#11151D] ring-1 ring-[#E2E6EB] hover:bg-[#F1F5F9]"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
          {!readOnly && <button
            type="button"
            onClick={reset}
            disabled={isLoading}
            className="mt-2 inline-flex items-center gap-1 text-[12px] text-[#C99532] underline-offset-2 hover:underline disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw className={`h-3 w-3 ${isLoading ? "animate-spin" : ""}`} aria-hidden="true" />
            {isLoading ? "Resetting…" : "Reset link"}
          </button>}
        </>
      )}
    </div>
  );
}
