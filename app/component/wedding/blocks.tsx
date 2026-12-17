"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Menu, Star, X } from "lucide-react";
import { URL_PATTERN } from "@/app/lib/wedding-utils";
import type { GiftEntry, ListItem } from "@/app/types/wedding.types";
import { FillImage, headingFont } from "./ThemeScope";

/** Pieces shared by the website layouts */

export const filled = (value?: string) => !!value && value.trim() !== "";

/** Web links only; saved drafts are not validated, so check again before rendering */
export const safeUrl = (value?: string) =>
  value && URL_PATTERN.test(value.trim()) ? value.trim() : undefined;

export const mapsSearch = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export const scrollToId = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

export const initials = (a: string, b: string) =>
  [a, b].map((n) => n.trim().charAt(0).toUpperCase()).filter(Boolean).join("&");

export function useCountdown(target: Date | null) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!target || now === null) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const diff = Math.max(0, target.getTime() - now);
  const total = Math.floor(diff / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export const countdownUnits = (c: ReturnType<typeof useCountdown>) =>
  [
    ["Days", c.days],
    ["Hours", c.hours],
    ["Minutes", c.minutes],
    ["Seconds", c.seconds],
  ] as const;

export function CopyButton({
  value,
  label,
  children,
  className = "",
}: {
  value: string;
  label: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the value is on screen to select
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${label}`}
      className={`inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-70 ${className}`}
    >
      {copied ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
      {children && (copied ? "Copied" : children)}
    </button>
  );
}

/** The design's map picture, opening the real venue in Google Maps */
export function MapPicture({ address, className = "" }: { address: string; className?: string }) {
  return (
    <a
      href={mapsSearch(address)}
      target="_blank"
      rel="noreferrer"
      aria-label={`Open ${address} in Google Maps`}
      className={`relative block w-full overflow-hidden transition-opacity hover:opacity-90 ${className}`}
    >
      <FillImage src="/templates/shared/map.jpg" className="object-cover" />
    </a>
  );
}

/**
 * Live Google map of the venue, found by its address. Google's own controls (directions, zoom,
 * full screen) come with it, and it needs no API key.
 */
export function GoogleMap({ address, className = "" }: { address: string; className?: string }) {
  // In the editor the address changes with every key press: wait for a pause before reloading the map
  const [query, setQuery] = useState(address);
  useEffect(() => {
    const timer = setTimeout(() => setQuery(address), 800);
    return () => clearTimeout(timer);
  }, [address]);

  return (
    <div className={`relative w-full overflow-hidden bg-[#E5E3DF] ${className}`}>
      <iframe
        // A new frame per address, so the map never adds steps to the browser's back button
        key={query}
        src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`}
        title={`Map to ${query}`}
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
}

/** Two columns on phones, four on desktop; the third row mixes tall tiles as in the design */
export function PhotoGrid({ photos }: { photos: string[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      {photos.map((src, i) => {
        const tall = photos.length >= 13 && [8, 10, 11].includes(i);
        return (
          <div
            key={`${i}-${src.slice(-24)}`}
            className={`relative aspect-[199/241] overflow-hidden rounded-[7px] ${
              tall ? "md:row-span-2 md:aspect-auto" : ""
            }`}
          >
            <FillImage src={src} alt={`Gallery photo ${i + 1}`} className="object-cover" />
          </div>
        );
      })}
    </div>
  );
}

const CARD_FONT = { fontFamily: "var(--font-dm-sans)" } as const;
const TITLE_FONT = { fontFamily: "var(--font-cal-sans)" } as const;

function WishCard({ item, onGift }: { item: ListItem; onGift?: () => void }) {
  const [purchased, setPurchased] = useState(false);
  const link = safeUrl(item.link);
  const stars = Number(item.rating) || 0;
  const gift =
    "flex h-10 w-full items-center justify-center rounded-[6px] bg-[#060D18] text-[14px] font-bold text-white transition-opacity hover:opacity-85";

  return (
    <li className="flex flex-col rounded-[12px] border border-[#EAF0F5] bg-white p-3 text-[#060D18]">
      <div className="relative aspect-square overflow-hidden rounded-[8px] bg-[#F8F7F7]">
        {item.image && <FillImage src={item.image} alt={item.name} className="object-contain p-2" />}
      </div>
      <p className="mt-3 text-[16px]" style={TITLE_FONT}>
        {item.name}
      </p>
      {filled(item.category) && (
        <p className="mt-1 text-[12px] font-medium" style={CARD_FONT}>
          {item.category}
        </p>
      )}
      {stars > 0 && (
        <div className="mt-1.5 flex gap-0.5" aria-label={`${stars} of 5 stars`}>
          {Array.from({ length: stars }, (_, i) => (
            <Star key={i} className="h-3 w-3 fill-[#FFB800] text-[#FFB800]" />
          ))}
        </div>
      )}
      <div className="mt-auto flex flex-col gap-2 pt-3" style={CARD_FONT}>
        {link ? (
          <a href={link} target="_blank" rel="noreferrer" className={gift}>
            Gift this
          </a>
        ) : (
          onGift && (
            <button type="button" onClick={onGift} className={gift}>
              Gift this
            </button>
          )
        )}
        <button
          type="button"
          aria-pressed={purchased}
          onClick={() => setPurchased((v) => !v)}
          className="flex h-10 w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#EAF4FB] text-[14px] font-bold text-[#07111F] transition-opacity hover:opacity-80"
        >
          {purchased && <Check className="h-4 w-4" />}
          {purchased ? "Marked as purchased" : "I’ve purchased this"}
        </button>
      </div>
    </li>
  );
}

export function CashGift({ gift }: { gift: GiftEntry }) {
  return (
    <div
      id="cash-gift"
      className="mt-6 grid scroll-mt-4 gap-6 rounded-[12px] bg-white p-5 text-[#060D18] md:grid-cols-2 md:p-6"
      style={CARD_FONT}
    >
      <div>
        <h3 className="text-[24px]" style={TITLE_FONT}>
          Cash gift
        </h3>
        <p className="mt-2 text-[14px]" style={CARD_FONT}>
          Contribute a cash gift toward the couple’s next chapter.
        </p>
        <div className="relative mx-auto mt-6 h-[200px] w-[200px] md:h-[240px] md:w-[240px]">
          <FillImage src="/templates/shared/cash-gift.svg" className="object-contain" />
        </div>
      </div>
      <div className="flex flex-col items-center justify-center gap-5 rounded-[8px] border border-[#EAF0F5] p-5 text-center">
        {filled(gift.note) && (
          <div>
            <p className="text-[14px] text-[#2D4D70]" style={CARD_FONT}>
              Account name
            </p>
            <p className="text-[22px] font-bold" style={CARD_FONT}>
              {gift.note}
            </p>
          </div>
        )}
        <div>
          <p className="text-[14px] text-[#2D4D70]" style={CARD_FONT}>
            Bank name
          </p>
          <p className="text-[22px] font-bold" style={CARD_FONT}>
            {gift.label}
          </p>
        </div>
        <div>
          <p className="text-[14px] text-[#2D4D70]" style={CARD_FONT}>
            Account number
          </p>
          <p className="break-all text-[32px] font-bold md:text-[36px]" style={CARD_FONT}>
            {gift.value}
          </p>
        </div>
        <CopyButton
          value={gift.value}
          label="account number"
          className="h-10 w-full rounded-[6px] bg-[#F1F5F9] text-[14px] font-bold"
        >
          Copy account number
        </CopyButton>
      </div>
    </div>
  );
}

/** Light panel by default; themed sits on the page colour with the template's own heading font */
export function Wishlist({ items, gift, themed }: { items: ListItem[]; gift?: GiftEntry; themed?: boolean }) {
  const named = items.filter((item) => filled(item.name));
  const cash = gift && filled(gift.value) ? gift : undefined;
  if (!named.length && !cash) return null;

  return (
    <section id="wishlist" className={`scroll-mt-4 px-5 py-14 md:py-24 ${themed ? "" : "bg-[#F8F7F7]"}`}>
      <div className="mx-auto w-full max-w-[1056px]">
        <h2
          className={`text-center ${themed ? "font-normal leading-tight" : "text-[36px] text-[#07111F] md:text-[48px]"}`}
          style={themed ? { ...headingFont, color: "var(--c-primary)", fontSize: "clamp(38px, 7vw, 102px)" } : TITLE_FONT}
        >
          Wishlist
        </h2>
        <p
          className={`mx-auto mt-3 text-center ${themed ? "max-w-[900px]" : "max-w-[640px] text-[14px] text-[#07111F]"}`}
          style={themed ? { fontFamily: "var(--f-body)", color: "var(--c-primary)", fontSize: "clamp(15px, 1.32vw, 19px)" } : CARD_FONT}
        >
          Be part of our journey as we build our new home with these starters, thank you for your
          support.
        </p>
        {named.length > 0 && (
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {named.map((item, i) => (
              <WishCard key={`${i}-${item.name}`} item={item} onGift={cash ? () => scrollToId("cash-gift") : undefined} />
            ))}
          </ul>
        )}
        {cash && <CashGift gift={cash} />}
      </div>
    </section>
  );
}

export const fluid = (min: number, vw: number, max: number) => `clamp(${min}px, ${vw}vw, ${max}px)`;

interface NavLink {
  id: string;
  label: string;
}

/** Inline links on desktop, a menu button on phones. Sits inside a relative header. */
export function SiteNav({ links, className = "", style }: { links: NavLink[]; className?: string; style?: React.CSSProperties }) {
  const [open, setOpen] = useState(false);
  if (!links.length) return null;
  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      <nav aria-label="Sections" className={`hidden items-center md:flex ${className}`} style={style}>
        {links.map((link) => (
          <button key={link.id} type="button" onClick={() => go(link.id)} className="transition-opacity hover:opacity-60">
            {link.label}
          </button>
        ))}
      </nav>
      <div className="md:hidden">
        <button
          type="button"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex h-11 w-11 items-center justify-center"
        >
          <span aria-hidden="true" className="flex flex-col gap-[5px]">
            <span className="block h-[2px] w-6 bg-current" />
            <span className="block h-[2px] w-6 bg-current" />
            <span className="block h-[2px] w-6 bg-current" />
          </span>
        </button>
        {open && (
          <nav
            aria-label="Sections"
            className="absolute inset-x-0 top-full z-30 flex flex-col items-center py-2 text-[16px] shadow-md"
            style={{ background: "var(--c-bg)", color: "var(--c-text)" }}
          >
            {links.map((link) => (
              <button key={link.id} type="button" onClick={() => go(link.id)} className="min-h-[44px] px-4">
                {link.label}
              </button>
            ))}
          </nav>
        )}
      </div>
    </>
  );
}

/** Full-screen menu on phones. A native modal dialog keeps focus inside and closes on Escape. */
export function MenuDialog({ items, highlight }: { items: NavLink[]; highlight: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const go = (id: string) => {
    ref.current?.close();
    scrollToId(id);
  };

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
        className="flex h-11 w-11 items-center justify-center"
      >
        <Menu className="h-6 w-6" />
      </button>
      <dialog
        ref={ref}
        aria-label="Menu"
        className="m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto bg-white p-0 text-[#0F0F0F] md:hidden"
        style={headingFont}
      >
        <div className="flex items-center justify-between border-b border-[#0F0F0F] py-3 pl-5 pr-2">
          <p className="text-[16px] font-semibold" style={headingFont}>Menu</p>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => ref.current?.close()}
            className="flex h-11 w-11 items-center justify-center"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        <nav aria-label="Sections" className="flex flex-col gap-1 px-5 py-5">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              className="min-h-[44px] rounded-[8px] px-2 text-left text-[16px] font-semibold"
              // The menu button sits at the top of the page, so the first item is always where the guest is
              style={i === 0 ? { background: highlight, color: "#fff" } : undefined}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </dialog>
    </div>
  );
}

export function Pin() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-[0.35em] h-[1em] w-[1em] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

export function Hanger() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-[0.35em] h-[1em] w-[1em] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 8a2.2 2.2 0 1 1 2.2-2.2M12 8v2.2L3 17h18l-9-6.8" />
    </svg>
  );
}

/** Dark questions band: the section colour behind a cream heading */
export function Faq({ items }: { items: ListItem[] }) {
  const rows = items.filter((q) => filled(q.question));
  if (!rows.length) return null;

  return (
    <section id="faq" className="scroll-mt-4 px-6 py-16 md:py-28" style={{ background: "var(--c-secondary)", color: "#fff" }}>
      <div className="mx-auto grid w-full max-w-[1200px] gap-10 md:grid-cols-2 md:gap-[120px]">
        <h2 className="font-medium" style={{ color: "var(--c-hero-text)", fontSize: fluid(36, 4.44, 64) }}>
          Questions?
        </h2>
        <dl className="flex flex-col gap-8">
          {rows.map((item, i) => (
            <div key={i}>
              <dt className="font-medium" style={{ fontSize: fluid(20, 2.2, 32) }}>
                {item.question}
              </dt>
              <dd className="mt-2 text-[16px]">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
