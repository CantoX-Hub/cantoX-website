"use client";

import { useRef } from "react";
import { ExternalLink, Menu, X } from "lucide-react";
import { ceremonyDateTime, coupleNames, formatTime, hasSection, parseLocalDate } from "@/app/lib/wedding-utils";
import type { TemplateDefinition, ThemeValues, WeddingContent } from "@/app/types/wedding.types";
import { CashGift, CopyButton, countdownUnits, filled, fluid, GoogleMap, mapsSearch, scrollToId, useCountdown } from "./blocks";
import { FillImage, headingFont, HeroImage, scriptFont } from "./ThemeScope";

/** Sections render only when filled in */

interface NavItem {
  id: string;
  label: string;
  /** Wording in the phone menu, when it differs */
  menuLabel?: string;
  /** In the phone menu only */
  menuOnly?: boolean;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** The design's deep brand colour (#3C1016) is the primary at 35% over black, so it follows a recolour */
const DARK = "color-mix(in srgb, var(--c-primary) 35%, black)";
/** Body copy: the deep colour, softened */
const SOFT = `color-mix(in srgb, ${DARK} 78%, var(--c-secondary))`;
const CHARCOAL = "#2A2829";
const NAV_FONT = { fontFamily: "var(--ff-league-spartan), var(--f-body)" } as const;

/** Part of the design, not the couple's own words */
const PROMISE = [
  "“Two souls, one direction",
  "What God joins, love holds.",
  "Every heartbeat, a promise.",
  "Not the end of searching.",
  "But the start of forever”",
];

/** "September 12, 2026" */
const shortDate = (iso: string) =>
  parseLocalDate(iso)?.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) ?? "";

function Eyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <p
      className="flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.3em] md:text-[12px]"
      style={{
        color: light ? "color-mix(in srgb, var(--c-primary) 60%, white)" : "var(--c-primary)",
        fontFamily: "var(--f-body)",
      }}
    >
      <span className="h-px w-7 bg-current md:w-9" />
      {children}
      <span className="h-px w-7 bg-current md:w-9" />
    </p>
  );
}

function SectionTitle({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <h2
      style={{ ...headingFont, color: light ? "#fff" : DARK }}
      className="mt-2 text-center text-[26px] font-light leading-tight md:mt-4 md:text-[50px]"
    >
      {children}
    </h2>
  );
}

/** Full-screen menu on phones. A native modal dialog keeps focus inside and closes on Escape. */
function MobileMenu({ items }: { items: NavItem[] }) {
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
              // The menu button sits in the hero, so the first item is always where the guest is
              style={i === 0 ? { background: "color-mix(in srgb, var(--c-primary) 78%, black)", color: "#fff" } : undefined}
            >
              {item.menuLabel ?? item.label}
            </button>
          ))}
        </nav>
      </dialog>
    </div>
  );
}

/** Phones repeat this rhythm: a tall photo beside two short ones, then two pairs of tall ones, then the first again */
const PHONE_PATTERN = ["tall", "short", "short", "tall", "tall", "tall", "tall", "tall", "short", "short"] as const;

/** Four columns on desktop, where a 13-photo gallery ends on three double-height photos as in the design */
function Lens({ photos }: { photos: string[] }) {
  return (
    <div className="mt-8 grid auto-rows-[29vw] grid-cols-2 gap-2.5 md:mt-20 md:auto-rows-[min(24.4vw,351px)] md:grid-cols-4 md:gap-6">
      {photos.map((src, i) => {
        const tall = PHONE_PATTERN[i % PHONE_PATTERN.length] === "tall";
        const tallOnDesktop = photos.length >= 13 && [8, 10, 11].includes(i);
        return (
          <div
            key={`${i}-${src.slice(-24)}`}
            className={`relative overflow-hidden rounded-[10px] ${tall ? "row-span-2" : ""} ${
              tallOnDesktop ? "md:row-span-2" : "md:row-span-1"
            }`}
          >
            <FillImage src={src} alt={`Gallery photo ${i + 1}`} className="object-cover object-[50%_25%]" />
          </div>
        );
      })}
    </div>
  );
}

export default function WebsiteLayout({
  template,
  content,
  theme,
}: {
  template: TemplateDefinition;
  content: WeddingContent;
  theme: ThemeValues;
}) {
  const countdown = useCountdown(ceremonyDateTime(content));
  const names = coupleNames(content);

  const storyBlocks = hasSection(template, "story")?.blocks ?? [];
  const storyText = (key: string) => content.story?.[key] ?? "";
  const intro = storyBlocks[0] ? storyText(storyBlocks[0].key) : "";
  const loveStory = content.gallery?.loveStory ?? [];
  const rows = storyBlocks
    .slice(1)
    .map((block, i) => ({ ...block, text: storyText(block.key), photo: loveStory[i] }))
    .filter((row) => filled(row.text) || row.photo);
  const hasStory = filled(intro) || rows.length > 0;

  const lens = (content.gallery?.lens ?? []).filter(Boolean);
  const contacts = (content.contacts ?? []).filter((c) => filled(c.name) || filled(c.phone));
  const gift = content.gifts?.find((g) => filled(g.value));
  const address = [content.venue, content.venueAddress].filter(filled).join(", ");
  // The design pairs the promise with the eighth gallery photo
  const promisePhoto = lens[7] ?? lens[lens.length - 1] ?? loveStory.find(Boolean);

  const details = [
    { label: "Date", value: shortDate(content.weddingDate) },
    { label: "Time", value: formatTime(content.ceremonyTime) },
    filled(content.colourScheme)
      ? { label: "Color of the day", value: content.colourScheme as string }
      : { label: "Venue", value: content.venue },
  ].filter((d) => filled(d.value));

  const nav = [
    { id: "welcome", label: "Welcome", menuOnly: true },
    hasStory && { id: "story", label: "Story", menuLabel: "Our Story" },
    details.length > 0 && { id: "details", label: "Details", menuLabel: "Schedule" },
    filled(address) && { id: "venue", label: "Getting There", menuOnly: true },
    lens.length > 0 && { id: "gallery", label: "Gallery", menuLabel: "Moments" },
    gift && { id: "cash-gift", label: "Cash Gift" },
    contacts.length > 0 && { id: "contact", label: "Contact", menuOnly: true },
    { id: "promise", label: "Our Promise" },
  ].filter(Boolean) as NavItem[];

  return (
    // globals.css sets a font on every <p>; inherit the template's instead
    <main className="[&_p]:[font-family:inherit]" style={{ background: "var(--c-secondary)", color: DARK }}>
      {/* Hero: on phones the names sit above the photo; on desktop the photo fills it */}
      <section
        id="welcome"
        className="relative flex min-h-[732px] flex-col overflow-hidden text-white md:min-h-[clamp(860px,71vw,1024px)]"
        style={{ background: "var(--c-hero-tint)" }}
      >
        <div className="absolute inset-x-0 bottom-0 h-[62%] [mask-image:linear-gradient(to_bottom,transparent,black_28%)] md:h-full md:[mask-image:none]">
          <HeroImage theme={theme} className="object-cover object-[50%_20%]" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/30 md:from-black/35 md:via-black/25 md:to-black/55" />

        <header
          className="relative z-10 flex min-h-[44px] items-center justify-between gap-6 pl-4 pr-1 shadow-[0_4px_10px_rgba(0,0,0,0.35)] md:min-h-[77px] md:px-[52px]"
          style={{ background: "color-mix(in srgb, color-mix(in srgb, var(--c-primary) 75%, black) 80%, transparent)" }}
        >
          <span className="relative h-8 w-24 shrink-0 md:h-11 md:w-32">
            {content.logo && <FillImage src={content.logo} alt="Logo" className="object-contain object-left" />}
          </span>
          <nav aria-label="Sections" className="hidden items-center gap-8 text-[18px] md:flex lg:gap-12 lg:text-[22px]" style={NAV_FONT}>
            {nav
              .filter((item) => !item.menuOnly)
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToId(item.id)}
                  className="shrink-0 border-b border-transparent pb-0.5 transition-colors hover:border-white"
                >
                  {item.label}
                </button>
              ))}
          </nav>
          <MobileMenu items={nav} />
        </header>

        <div className="relative z-10 flex flex-col items-center px-4 pt-10 text-center md:flex-1 md:justify-end md:pb-20 md:pt-16 xl:pb-[150px]">
          {/* The desktop design leaves the faces clear and shows the names in the closing band */}
          <h1 style={headingFont} className="mb-9 break-words text-[clamp(32px,10.5vw,48px)] leading-tight md:sr-only">
            {names}
          </h1>

          <div className="grid w-full max-w-[420px] grid-cols-4 gap-2.5 md:max-w-[931px] md:gap-[30px]">
            {countdownUnits(countdown).map(([label, value]) => (
              <div
                key={label}
                className="rounded-[4px] border border-white/60 bg-black/35 px-1 py-2 backdrop-blur-[3px] md:rounded-[8px] md:border-white md:py-7"
                style={{ fontFamily: "var(--f-body)" }}
              >
                <p
                  className="text-[26px] leading-none tracking-[0.04em] md:text-[clamp(40px,4.3vw,62px)]"
                  style={{ color: "color-mix(in srgb, var(--c-primary) 82%, #ff2d4f)" }}
                >
                  {label === "Days" ? value : pad(value)}
                </p>
                <p className="mt-1 text-[clamp(8px,2.2vw,10px)] uppercase tracking-[0.12em] md:text-[clamp(13px,1.3vw,18px)] md:tracking-[0.16em]">
                  {label}
                </p>
              </div>
            ))}
          </div>

          {(hasStory || contacts.length > 0) && (
            <div className="mt-3 flex justify-center gap-3 text-[11px] tracking-[0.15em] md:mt-[22px] md:gap-[30px] md:text-[19px]">
              {hasStory && (
                <button
                  type="button"
                  onClick={() => scrollToId("story")}
                  className="h-11 w-[120px] rounded-[3px] uppercase bg-[#EFE9EA] transition-opacity hover:opacity-85 md:h-[70px] md:w-[250px] md:rounded-[6px]"
                  style={{ color: DARK }}
                >
                  Our story
                </button>
              )}
              {contacts.length > 0 && (
                <button
                  type="button"
                  onClick={() => scrollToId("contact")}
                  className="h-11 w-[120px] rounded-[3px] uppercase border border-white/80 transition-colors hover:bg-white/10 md:h-[70px] md:w-[250px] md:rounded-[6px]"
                >
                  Contact
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Welcome message */}
      {filled(content.aboutText) && (
        <section className="mx-auto w-full max-w-[720px] px-6 pt-12 text-center md:pt-24">
          <Eyebrow>Welcome</Eyebrow>
          <p className="mt-4 whitespace-pre-line text-[15px] leading-7 md:text-[18px] md:leading-8" style={{ ...headingFont, color: SOFT }}>
            {content.aboutText}
          </p>
        </section>
      )}

      {/* Story */}
      {hasStory && (
        <section id="story" className="mx-auto w-full max-w-[1024px] scroll-mt-4 px-6 py-12 md:py-[100px]">
          <Eyebrow>Our journey</Eyebrow>
          <SectionTitle>Our Love Story</SectionTitle>
          {filled(intro) && (
            <p
              className="mx-auto mt-3 max-w-[970px] whitespace-pre-line text-center text-[14px] font-light leading-6 md:mt-6 md:text-[18px] md:leading-8"
              style={{ ...headingFont, color: SOFT }}
            >
              {intro}
            </p>
          )}

          <div className="mt-12 flex flex-col gap-16 md:mt-[100px] md:gap-[100px]">
            {rows.map((row, i) => {
              const photoFirst = i % 2 === 1;
              return (
                <div
                  key={row.key}
                  className={`flex flex-col items-center gap-8 md:gap-[clamp(48px,9.5vw,136px)] ${
                    photoFirst ? "md:flex-row-reverse" : "md:flex-row"
                  }`}
                >
                  <div className={`w-full text-center md:flex-1 ${row.photo ? (photoFirst ? "md:text-left" : "md:text-right") : ""}`}>
                    <h3 style={headingFont} className="text-[24px] font-light md:text-[31px]">
                      {row.label}
                    </h3>
                    <p
                      className="mt-2 whitespace-pre-line text-[14px] font-light leading-6 md:mt-3 md:text-[15px]"
                      style={{ ...headingFont, color: SOFT }}
                    >
                      {row.text}
                    </p>
                  </div>
                  {row.photo && (
                    <div className="relative aspect-[4/5] w-full max-w-[340px] shrink-0 overflow-hidden rounded-[10px] md:w-[47%] md:max-w-[458px]">
                      <FillImage src={row.photo} alt={row.label} className="object-cover" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Details: split by upright lines, between columns on desktop and between rows on phones */}
      {details.length > 0 && (
        <section id="details" className="scroll-mt-4 px-5 py-16 text-white md:py-[110px]" style={{ background: DARK }}>
          <Eyebrow light>Save the date</Eyebrow>
          <SectionTitle light>Wedding Details</SectionTitle>
          <dl className="mx-auto mt-12 flex max-w-[900px] flex-col items-center justify-center md:mt-14 md:flex-row">
            {details.map((item, i) => (
              <div key={item.label} className="flex flex-col items-center md:flex-row">
                {i > 0 && <span aria-hidden="true" className="my-7 h-[71px] w-[2px] shrink-0 bg-white/80 md:my-0 md:h-[127px]" />}
                <div className="max-w-[320px] px-4 text-center md:px-[58px]">
                  <dt className="text-[12px] uppercase tracking-[0.28em]">{item.label}</dt>
                  <dd className="mt-2 whitespace-pre-line text-[15px] leading-[1.3] md:text-[14px]">{item.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Venue */}
      {filled(address) && (
        <section id="venue" className="mx-auto w-full max-w-[1252px] scroll-mt-4 px-6 py-12 md:py-[100px]">
          <Eyebrow>Find us</Eyebrow>
          <SectionTitle>Getting There</SectionTitle>
          <GoogleMap
            address={address}
            className="mt-7 aspect-[369/300] rounded-[4px] shadow-[0_2px_5px_rgba(0,0,0,0.25)] md:mt-[84px] md:aspect-[1204/865] md:max-h-[80vh] md:rounded-[8px]"
          />
          <div className="mt-5 flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
            <p className="text-[15px] leading-6 md:text-[16px]">{address}</p>
            <div className="flex shrink-0 flex-wrap justify-center gap-3 text-[14px]">
              <CopyButton value={address} label="venue address" className="h-11 rounded-[4px] border border-current px-4">
                Copy address
              </CopyButton>
              <a
                href={mapsSearch(address)}
                target="_blank"
                rel="noreferrer"
                className="flex h-11 items-center gap-2 rounded-[4px] px-4 text-white transition-opacity hover:opacity-85"
                style={{ background: DARK }}
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Open in Google Maps
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Gallery */}
      {lens.length > 0 && (
        <section id="gallery" className="mx-auto w-full max-w-[1276px] scroll-mt-4 px-6 py-12 md:py-[100px]">
          <Eyebrow>Moments</Eyebrow>
          <SectionTitle>Through Our Lens</SectionTitle>
          <Lens photos={lens} />
        </section>
      )}

      {/* Cash gift. The wishlist will sit above it. */}
      {gift && (
        <section className="mx-auto w-full max-w-[1104px] px-6 pb-16 pt-4 md:pb-[130px]">
          <CashGift gift={gift} />
        </section>
      )}

      {/* Contact */}
      {contacts.length > 0 && (
        <section id="contact" className="mx-auto w-full max-w-[860px] scroll-mt-4 px-6 pb-16 pt-4 md:pb-[130px]">
          <Eyebrow>Say hello</Eyebrow>
          <SectionTitle>Contact</SectionTitle>
          <div className="mt-8 flex flex-col justify-center gap-3 md:flex-row">
            {contacts.map((person, i) => (
              <a
                key={i}
                href={`tel:${person.phone.replace(/\s/g, "")}`}
                className="rounded-[8px] bg-white/70 p-4 text-center transition-colors hover:bg-white md:max-w-[270px] md:flex-1"
              >
                <p className="text-[15px] font-medium">{person.name}</p>
                <p className="mt-1 text-[14px] opacity-70">{person.phone}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Our promise */}
      <section
        id="promise"
        className="flex scroll-mt-4 flex-col text-white md:min-h-[607px] md:flex-row"
        style={{ background: CHARCOAL }}
      >
        {promisePhoto && (
          <div className="px-7 pt-2.5 md:w-[37%] md:p-0">
            <div className="relative aspect-[383/398] md:aspect-auto md:h-full">
              <FillImage src={promisePhoto} alt={names} className="object-cover object-[50%_20%]" />
            </div>
          </div>
        )}
        <div className="flex flex-1 items-center justify-center px-5 py-10 md:px-8">
          <blockquote
            className="relative px-[22px] py-6 font-light md:px-10 md:py-11"
            style={{ ...headingFont, fontSize: fluid(18, 2.85, 41), lineHeight: 1.24 }}
          >
            <span aria-hidden="true" className="absolute left-0 top-0 h-[54%] w-[41%] border-l-2 border-t-2 border-white md:border-l-[3px] md:border-t-[3px]" />
            <span aria-hidden="true" className="absolute bottom-0 right-0 h-[54%] w-[41%] border-b-2 border-r-2 border-white md:border-b-[3px] md:border-r-[3px]" />
            {PROMISE.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </blockquote>
        </div>
      </section>

      {/* Closing names */}
      <footer
        className="mt-[50px] flex min-h-[600px] flex-col items-center justify-center px-5 py-16 text-center text-white md:mt-[120px] md:min-h-[620px]"
        style={{ background: DARK }}
      >
        <p className="max-w-full break-words leading-[1.25]" style={{ ...scriptFont, fontSize: "clamp(64px, 10.4vw, 150px)" }}>
          {names}
        </p>
        {filled(content.hashtag) && <p className="mt-6 text-[14px] tracking-[0.2em] opacity-80">{content.hashtag}</p>}
      </footer>
    </main>
  );
}
