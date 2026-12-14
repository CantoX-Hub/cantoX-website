"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, Gem, X } from "lucide-react";
import { useWeddingTemplates } from "@/app/lib/use-wedding-templates";
import { LOCK_COPY, lockFromError, UPGRADE_HREF } from "@/app/lib/wedding-access";
import { useChangeWeddingTemplateMutation } from "@/app/services/api";
import { getErrorCode, getErrorMessage, hasStatus } from "@/app/services/baseQuery";
import type { ApiWedding } from "@/app/types/wedding-api.types";

/** What a refused switch means for the user */
function switchErrorMessage(error: unknown) {
  const lock = lockFromError(error);
  if (lock) return LOCK_COPY[lock].error;
  switch (getErrorCode(error)) {
    case "ENTITLEMENT_REQUIRED":
    case "PREMIUM_REQUIRED":
      return "This is a Premium template. Upgrade to Premium to switch to it.";
    case "TEMPLATE_NOT_ACTIVE":
      return "That template is no longer available. Choose another one.";
    case "TEMPLATE_NOT_FOUND":
    case "WEDDING_NOT_FOUND":
      return "We couldn't find that template or website. Refresh the page and try again.";
  }
  if (hasStatus(error, 403)) return "You don't have permission to change this website's template.";
  return getErrorMessage(error, "We couldn't change the template. Please try again.");
}

/**
 * Moves a saved wedding onto another design (POST /weddings/:id/change-template).
 * Content is kept, and so are the colours and fonts the new template also has.
 */
export default function ChangeTemplateDialog({
  wedding,
  onClose,
  onChanged,
}: {
  wedding: ApiWedding;
  onClose: () => void;
  onChanged: (wedding: ApiWedding) => void;
}) {
  const { templates, isLoading, error, refetch, isFetching } = useWeddingTemplates("All");
  const [changeTemplate, { isLoading: switching }] = useChangeWeddingTemplateMutation();
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [failure, setFailure] = useState<{ message: string; upgrade: boolean } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !switching && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, switching]);

  const options = templates.filter((t) => t.template.id !== wedding.templateId);
  const picked = options.find((t) => t.template.id === pickedId)?.template;
  const isLive = wedding.publishStatus === "published";

  const confirm = async () => {
    if (!picked || switching) return;
    setFailure(null);
    try {
      onChanged(await changeTemplate({ id: wedding.id, templateId: picked.id }).unwrap());
    } catch (e) {
      const code = getErrorCode(e);
      setFailure({
        message: switchErrorMessage(e),
        upgrade: code === "ENTITLEMENT_REQUIRED" || code === "PREMIUM_REQUIRED" || code === "ENTITLEMENT_EXPIRED",
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#171A20]/70 px-4 py-6"
      onClick={() => !switching && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-template-title"
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-full w-full max-w-[640px] flex-col rounded-lg bg-white shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E9EF] px-5 py-4">
          <div>
            <h2 id="change-template-title" className="text-[17px] font-semibold text-[#11151D]">
              Change template
            </h2>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              Currently <span className="font-medium text-[#11151D]">{wedding.template.name}</span>. Pick a new
              design for {wedding.coupleDisplayNames?.trim() || "this website"}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={switching}
            aria-label="Close"
            className="text-[#6B7280] hover:text-[#11151D] disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-busy="true">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] animate-pulse rounded-md bg-[#F1F2F4]" />
              ))}
            </div>
          ) : error ? (
            <div role="alert" className="py-8 text-center">
              <p className="text-[14px] text-[#6B7280]">{getErrorMessage(error, "We couldn't load the templates.")}</p>
              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className="mt-3 rounded-md border border-[#D5D9E0] px-4 py-2 text-[14px] font-medium text-[#060D18] hover:bg-[#F4F5F7] disabled:opacity-60"
              >
                {isFetching ? "Trying again…" : "Try again"}
              </button>
            </div>
          ) : options.length === 0 ? (
            <p className="py-8 text-center text-[14px] text-[#6B7280]">There are no other templates to switch to yet.</p>
          ) : (
            <div role="radiogroup" aria-label="Templates" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {options.map(({ template }) => {
                const active = template.id === pickedId;
                return (
                  <button
                    key={template.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setPickedId(template.id);
                      setFailure(null);
                    }}
                    disabled={switching}
                    className={`group relative overflow-hidden rounded-md border-2 text-left transition-colors ${
                      active ? "border-[#C9933A]" : "border-[#E2E8F0] hover:border-[#C9D1DC]"
                    }`}
                  >
                    <div className="relative aspect-square w-full bg-[#F4F1EC]">
                      <Image
                        src={template.thumbnail}
                        alt=""
                        fill
                        unoptimized={template.thumbnail.startsWith("http")}
                        className="object-cover"
                        sizes="200px"
                      />
                      {active && (
                        <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#C9933A] text-white">
                          <Check className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                      <span className="truncate text-[13px] font-medium text-[#171A20]">{template.name}</span>
                      {template.tier === "Premium" && (
                        <Gem aria-label="Premium" className="h-3.5 w-3.5 shrink-0 fill-[#C9933A] text-[#C9933A]" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="border-t border-[#E6E9EF] px-5 py-4">
          <p className="text-[12px] leading-5 text-[#6B7280]">
            Your names, date, venue, story and photos are kept. Colours and fonts the new template doesn&apos;t have
            go back to its defaults.
            {isLive && <span className="text-[#A87A22]"> Your site is live, so guests will see the new design straight away.</span>}
          </p>
          {failure && (
            <p role="alert" className="mt-2 text-[12px] text-[#E5484D]">
              {failure.message}{" "}
              {failure.upgrade && (
                <a href={UPGRADE_HREF} className="font-semibold text-[#C99532] underline-offset-2 hover:underline">
                  See plans
                </a>
              )}
            </p>
          )}
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={switching}
              className="h-10 rounded-[4px] px-4 text-[14px] font-medium text-[#11151D] hover:bg-[#F1F5F9] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirm}
              disabled={!picked || switching}
              className="h-10 rounded-[4px] bg-[#C9933A] px-4 text-[14px] font-semibold text-white hover:bg-[#B78628] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {switching ? "Switching…" : picked ? `Switch to ${picked.name}` : "Switch template"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
