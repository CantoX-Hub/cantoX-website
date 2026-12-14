"use client";

import { useEffect, useId, useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { useLazyCheckWeddingSlugQuery } from "@/app/services/api";
import { inputClass } from "./fields";

export type SlugStatus = "idle" | "checking" | "available" | "taken" | "invalid" | "error";

/** Lowercase letters, numbers and single hyphens, no hyphen at either end, 3–60 long */
export const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){1,58}[a-z0-9]$/;

/** Tidies what's typed into a web address. Keeps a trailing hyphen so "tobi-" can still be typed. */
export function normalizeSlugInput(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+/, "")
    .slice(0, 60);
}

/** The finished web address: no hyphen at the end */
export const finishSlug = (value: string) => value.replace(/-+$/, "");

/**
 * The site's web address (/wedding/<slug>), checked against the backend as it's typed.
 * `saved` is the wedding's current address: it is always "available" to that wedding.
 */
export default function WebAddressField({
  value,
  saved,
  live,
  error,
  optional = false,
  onChange,
  onStatus,
}: {
  /** Hides the required mark (e.g. when the backend picks an address if none is given) */
  optional?: boolean;
  value: string;
  saved?: string;
  live: boolean;
  error?: string;
  onChange: (slug: string) => void;
  onStatus: (status: SlugStatus) => void;
}) {
  const id = useId();
  const [check] = useLazyCheckWeddingSlugQuery();
  const [status, setStatus] = useState<SlugStatus>("idle");
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);

  const slug = finishSlug(value);

  // Debounced availability check
  useEffect(() => {
    let cancelled = false;
    const set = (s: SlugStatus) => {
      if (cancelled) return;
      setStatus(s);
      onStatus(s);
    };
    if (!slug) return set("idle");
    if (!SLUG_PATTERN.test(slug)) return set("invalid");
    if (slug === saved) return set("available");

    set("checking");
    const timer = setTimeout(async () => {
      try {
        const result = await check(slug).unwrap();
        set(result.available ? "available" : "taken");
      } catch {
        set("error");
      }
    }, 450);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // onStatus is a setter from the parent; re-checking only depends on the address
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, saved, check]);

  const message =
    error ??
    (status === "invalid"
      ? "Use 3–60 lowercase letters, numbers or hyphens."
      : status === "taken"
        ? "That web address is already taken. Try another one."
        : status === "error"
          ? "We couldn't check this address right now. You can still save."
          : undefined);
  const bad = !!error || status === "invalid" || status === "taken";

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[12px] font-medium text-[#252A33]">
        Web address
        {optional ? (
          <span className="ml-1 font-normal text-[#9CA3AF]">(optional)</span>
        ) : (
          <span className="ml-0.5 text-[#E5484D]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div
        className={`flex items-center overflow-hidden rounded-[4px] border bg-[#F8F9FB] focus-within:border-[#C99532] focus-within:bg-white ${
          bad ? "border-[#E5484D]" : "border-[#E5E7EB]"
        }`}
      >
        <span className="shrink-0 select-none pl-3 text-[12px] text-[#9CA3AF]">/wedding/</span>
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(normalizeSlugInput(e.target.value))}
          onBlur={() => onChange(finishSlug(value))}
          placeholder="tobi-and-sarah"
          spellCheck={false}
          autoCapitalize="none"
          autoComplete="off"
          aria-invalid={bad}
          aria-describedby={`${id}-hint`}
          className={`${inputClass} h-10 min-w-0 flex-1 border-0 bg-transparent pl-0.5 focus:bg-transparent`}
        />
        <span className="flex w-8 shrink-0 justify-center" aria-hidden="true">
          {status === "checking" && <Loader2 className="h-4 w-4 animate-spin text-[#9CA3AF]" />}
          {status === "available" && <Check className="h-4 w-4 text-[#1F7A33]" />}
          {(status === "taken" || status === "invalid") && <X className="h-4 w-4 text-[#E5484D]" />}
        </span>
      </div>
      <p id={`${id}-hint`} role={bad ? "alert" : undefined} className={`mt-1 text-[12px] ${bad ? "text-[#E5484D]" : "text-[#6B7280]"}`}>
        {message ??
          (status === "available" && slug !== saved
            ? "This address is available."
            : `Guests will visit ${origin || ""}/wedding/${slug || "your-names"}`)}
      </p>
      {live && saved && slug !== saved && (
        <p className="mt-1 text-[12px] text-[#A87A22]">
          Your site is live. Saving moves it to this new address, and the old link will stop working.
        </p>
      )}
    </div>
  );
}
