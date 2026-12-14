"use client";

import { useEffect, useId, useState } from "react";
import { X } from "lucide-react";
import WebAddressField, { finishSlug, type SlugStatus } from "@/app/component/dashboard/templates/studio/WebAddressField";
import { inputClass } from "@/app/component/dashboard/templates/studio/fields";
import { COUPLE_WEDDING_LIMIT } from "@/app/lib/studio-href";
import { LOCK_COPY, lockFromError } from "@/app/lib/wedding-access";
import { slugify } from "@/app/lib/wedding-utils";
import { useDuplicateWeddingMutation } from "@/app/services/api";
import { getErrorCode, getErrorMessage } from "@/app/services/baseQuery";
import type { ApiWedding } from "@/app/types/wedding-api.types";

const NAMES_MAX = 120;

/**
 * Copies a wedding's template and style into a new draft (POST /weddings/:id/duplicate),
 * e.g. a second site for the reception. The new draft starts with blank content.
 */
export default function DuplicateWeddingDialog({
  wedding,
  atLimit,
  onClose,
  onDuplicated,
}: {
  wedding: ApiWedding;
  /** A couple who already has the most websites allowed */
  atLimit: boolean;
  onClose: () => void;
  onDuplicated: (copy: ApiWedding) => void;
}) {
  const namesId = useId();
  const [duplicate, { isLoading }] = useDuplicateWeddingMutation();
  const original = wedding.coupleDisplayNames?.trim();
  const [names, setNames] = useState(original ? `${original} (copy)` : "");
  const [namesError, setNamesError] = useState<string | undefined>();
  // Suggested from the names until the user types an address
  const [slugInput, setSlugInput] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [slugStatus, setSlugStatus] = useState<SlugStatus>("idle");
  const [slugError, setSlugError] = useState<string | undefined>();
  const [failure, setFailure] = useState<string | undefined>();
  const slugValue = slugTouched ? slugInput : slugify(names);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !isLoading && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, isLoading]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || atLimit) return;
    setFailure(undefined);

    const displayNames = names.trim();
    if (!displayNames) {
      setNamesError("Give the new website a name");
      return;
    }
    const slug = finishSlug(slugValue);
    if (slug && (slugStatus === "invalid" || slugStatus === "taken")) {
      setSlugError(
        slugStatus === "taken"
          ? "That web address is already taken. Try another one."
          : "Use 3–60 lowercase letters, numbers or hyphens."
      );
      return;
    }

    try {
      const copy = await duplicate({ id: wedding.id, coupleDisplayNames: displayNames, ...(slug ? { slug } : {}) }).unwrap();
      onDuplicated(copy);
    } catch (err) {
      const lock = lockFromError(err);
      switch (lock ? "LOCK" : getErrorCode(err)) {
        case "LOCK":
          setFailure(LOCK_COPY[lock!].error);
          break;
        case "SLUG_TAKEN":
          setSlugError("That web address is already taken. Try another one.");
          break;
        case "WEDDING_LIMIT_REACHED":
          setFailure(`Couples can have up to ${COUPLE_WEDDING_LIMIT} wedding websites. Delete one to make a copy.`);
          break;
        default:
          setFailure(getErrorMessage(err, "We couldn't duplicate this website. Please try again."));
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#171A20]/70 px-4 py-6"
      onClick={() => !isLoading && onClose()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="duplicate-title"
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[440px] rounded-lg bg-white shadow-xl"
        noValidate
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E9EF] px-5 py-4">
          <div>
            <h2 id="duplicate-title" className="text-[17px] font-semibold text-[#11151D]">
              Duplicate website
            </h2>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              Starts a new draft on <span className="font-medium text-[#11151D]">{wedding.template.name}</span> with the
              same colours and fonts. Names, dates, photos and other details start empty.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close"
            className="text-[#6B7280] hover:text-[#11151D] disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {atLimit ? (
          <div className="px-5 py-5">
            <p role="alert" className="text-[14px] text-[#11151D]">
              You already have {COUPLE_WEDDING_LIMIT} wedding websites, the most a couple can have.
            </p>
            <p className="mt-1 text-[13px] text-[#6B7280]">Delete one from My templates to make a copy.</p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-[4px] bg-[#F1F5F9] px-4 text-[14px] font-medium text-[#11151D] hover:bg-[#E7EBEF]"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <>
            <fieldset disabled={isLoading} className="flex min-w-0 flex-col gap-4 px-5 py-4">
              <div>
                <label htmlFor={namesId} className="mb-1.5 block text-[12px] font-medium text-[#252A33]">
                  Website name
                  <span className="ml-0.5 text-[#E5484D]" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id={namesId}
                  value={names}
                  maxLength={NAMES_MAX}
                  autoFocus
                  onChange={(e) => {
                    setNames(e.target.value);
                    setNamesError(undefined);
                  }}
                  placeholder="Tobi & Sarah (Evening Reception)"
                  aria-invalid={!!namesError}
                  className={`${inputClass} h-10 ${namesError ? "border-[#E5484D]" : "border-[#E5E7EB]"}`}
                />
                {namesError && (
                  <p role="alert" className="mt-1 text-[12px] text-[#E5484D]">
                    {namesError}
                  </p>
                )}
              </div>

              <WebAddressField
                optional
                value={slugValue}
                live={false}
                error={slugError}
                onChange={(next) => {
                  setSlugInput(next);
                  setSlugTouched(true);
                  setSlugError(undefined);
                }}
                onStatus={setSlugStatus}
              />
            </fieldset>

            <div className="border-t border-[#E6E9EF] px-5 py-4">
              {failure && (
                <p role="alert" className="mb-3 text-[12px] text-[#E5484D]">
                  {failure}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isLoading}
                  className="h-10 rounded-[4px] px-4 text-[14px] font-medium text-[#11151D] hover:bg-[#F1F5F9] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="h-10 rounded-[4px] bg-[#C9933A] px-4 text-[14px] font-semibold text-white hover:bg-[#B78628] disabled:cursor-wait disabled:opacity-60"
                >
                  {isLoading ? "Duplicating…" : "Duplicate"}
                </button>
              </div>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
