"use client";

import { useState } from "react";
import {
  ceremonyDateTime,
  coupleNames,
  formatTime,
  parseLocalDate,
} from "@/app/lib/wedding-utils";
import type { TemplateDefinition, ThemeValues, WeddingContent } from "@/app/types/wedding.types";
import {
  countdownUnits,
  filled,
  initials,
  MapPicture,
  PhotoGrid,
  scrollToId,
  useCountdown,
  Wishlist,
} from "./blocks";
import { FillImage, headingFont } from "./ThemeScope";

/** Black and accent-colour site: split hero, details table, schedule, gallery, wishlist */

const accent = { color: "var(--c-primary)" } as const;
const accentHeading = { ...headingFont, color: "var(--c-primary)" } as const;
const light = { background: "var(--c-secondary)", color: "#000" } as const;
const sans = { fontFamily: "var(--f-body)" } as const;

const longDate = (iso: string, weekday = false) => {
  const date = parseLocalDate(iso);
  if (!date) return "";
  return date.toLocaleDateString("en-US", {
    ...(weekday ? { weekday: "short" as const } : {}),
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

const clockRange = (start?: string, end?: string) =>
  [start, end].map((t) => formatTime(t ?? "").replace(/(AM|PM)$/, " $1")).filter(Boolean).join(" – ");

/** Main photo with a sliver of each of the others; picking a sliver brings it forward */
function HeroPhotos({ photos, alt }: { photos: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  if (!photos.length) return null;
  const current = active % photos.length;
  const others = photos.map((_, i) => (current + i) % photos.length).slice(1);

  return (
    <div className="flex aspect-[4/5] w-full max-w-[600px] gap-2 md:aspect-auto md:h-[688px]">
      <div className="relative flex-1 overflow-hidden rounded-[4px] bg-white">
        <FillImage src={photos[current]} alt={alt} priority className="object-cover" />
      </div>
      {others.map((index) => (
        <button
          key={index}
          type="button"
          onClick={() => setActive(index)}
          aria-label={`Show photo ${index + 1}`}
          className="relative hidden w-[72px] shrink-0 overflow-hidden rounded-[4px] bg-white transition-opacity hover:opacity-80 md:block"
        >
          <FillImage src={photos[index]} className="object-cover" />
        </button>
      ))}
    </div>
  );
}

export default function ModernLayout({
  content,
}: {
  template: TemplateDefinition;
  content: WeddingContent;
  theme: ThemeValues;
}) {
  const countdown = useCountdown(ceremonyDateTime(content));
  const pictures = content.gallery?.loveStory ?? [];
  const photos = pictures.slice(0, 3).filter(Boolean);
  const closing = pictures[3];
  const lens = (content.gallery?.lens ?? []).filter(Boolean);
  const events = (content.lists?.events ?? []).filter((e) => filled(e.title));
  const wishlist = content.lists?.wishlist ?? [];
  const contacts = (content.contacts ?? []).filter((c) => filled(c.name) || filled(c.phone));
  const address = [content.venue, content.venueAddress].filter(filled).join(", ");
  const mark = initials(content.partner1, content.partner2);
  const tag = filled(content.hashtag) ? content.hashtag! : `#${mark}`;
  const hasWishlist = wishlist.some((w) => filled(w.name)) || filled(content.gifts?.[0]?.value);

  const nav = [
    { id: "details", label: "Details" },
    lens.length > 0 && { id: "gallery", label: "Gallery" },
    hasWishlist && { id: "wishlist", label: "Wishlist" },
  ].filter(Boolean) as { id: string; label: string }[];

  const details = [
    ["Time", filled(content.ceremonyTime) ? `Promptly at ${clockRange(content.ceremonyTime)}` : ""],
    ["Date", longDate(content.weddingDate)],
    ["Color scheme", content.colourScheme],
    ["Location", content.venue],
    ["Security access", content.securityAccess],
    ["Attendance policy", content.attendancePolicy],
  ].filter((row): row is [string, string] => filled(row[1]));

  const names = (
    <>
      <span className="block">{content.partner1} &amp;</span>
      <span className="block">{content.partner2}</span>
    </>
  );

  return (
    <main style={{ background: "var(--c-bg)", color: "var(--c-text)" }} className="[&_p]:[font-family:var(--f-body)]">
      <header className="bg-white">
        <div className="mx-auto flex h-[72px] w-full max-w-[1320px] items-center justify-between px-5 md:h-[132px]">
          {content.logo ? (
            <span className="relative h-12 w-28">
              <FillImage src={content.logo} alt="Logo" className="object-contain object-left" />
            </span>
          ) : (
            <span className="text-[28px] font-black md:text-[40px]" style={accentHeading}>
              {mark}
            </span>
          )}
          <nav aria-label="Sections" className="flex gap-4 md:gap-16">
            {nav.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToId(item.id)}
                className="text-[13px] font-bold tracking-[0.2em] text-black transition-opacity hover:opacity-60 md:text-[16px]"
                style={sans}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Hero: names first on phones, photos first on desktop */}
      <section className="mx-auto flex w-full max-w-[1320px] flex-col items-center gap-10 px-5 py-10 md:flex-row md:py-[120px]">
        {photos.length > 0 && (
          <div className="order-2 flex w-full justify-center md:order-1 md:w-1/2">
            <HeroPhotos photos={photos} alt={coupleNames(content)} />
          </div>
        )}
        <div className={`order-1 w-full md:order-2 ${photos.length ? "md:w-1/2 md:pl-6" : "mx-auto max-w-[640px] text-center"}`}>
          <p className="text-[24px] font-black md:text-[40px]" style={accentHeading}>
            <span style={headingFont}>{tag}</span>
          </p>
          <h1
            aria-label={coupleNames(content)}
            className="mt-2 text-[52px] font-extrabold leading-[1.28] md:text-[min(96px,6.6vw)]"
            style={accentHeading}
          >
            {names}
          </h1>
          {filled(content.tagline) && (
            <p className="mt-4 text-[16px] md:text-[24px]" style={accent}>
              {content.tagline}
            </p>
          )}

          <div className="mt-8 grid grid-cols-4 gap-2 md:gap-3">
            {countdownUnits(countdown).map(([label, value]) => (
              <div
                key={label}
                className="rounded-[4px] border py-3 text-center md:py-4"
                style={{
                  borderColor: "var(--c-primary)",
                  background: "color-mix(in srgb, var(--c-primary) 10%, transparent)",
                }}
              >
                <p className="text-[28px] font-semibold md:text-[44px]" style={accent} aria-label={`${value} ${label}`}>
                  {value}
                </p>
                <p className="mt-1 text-[12px] uppercase tracking-[0.04em] xl:text-[15px] xl:tracking-[0.2em]">
                  {label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => scrollToId("details")}
              className="h-12 flex-1 rounded-[4px] text-[15px] font-extrabold tracking-[0.05em] text-black transition-opacity hover:opacity-85 md:text-[16px]"
              style={{ ...sans, background: "var(--c-primary)" }}
            >
              Details
            </button>
            {contacts.length > 0 && (
              <button
                type="button"
                onClick={() => scrollToId("contact")}
                className="h-12 flex-1 rounded-[4px] border text-[15px] font-extrabold tracking-[0.05em] transition-opacity hover:opacity-75 md:text-[16px]"
                style={{ ...sans, ...accent, borderColor: "var(--c-primary)" }}
              >
                Contact
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Details */}
      <section id="details" className="scroll-mt-4 px-5 py-14 md:py-[120px]">
        <h2 className="text-center text-[30px] md:text-[48px]" style={sans}>
          Wedding Details
        </h2>
        <dl className="mx-auto mt-10 grid w-full max-w-[1240px] grid-cols-2 gap-x-8 gap-y-10 md:mt-20 md:gap-x-[134px] md:gap-y-[100px]">
          {details.map(([label, value], i) => (
            <div key={label} className={i % 2 === 0 ? "text-right" : "text-left"}>
              <dt className="text-[12px] font-bold uppercase tracking-[0.1em]" style={accent}>
                {label}
              </dt>
              <dd className="mt-3 text-[15px] tracking-[0.1em] md:text-[24px]">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Map and schedule */}
      <section className="px-5 py-12 md:py-[120px]" style={light}>
        <div className="mx-auto w-full max-w-[1204px]">
          <MapPicture address={address} className="aspect-[4/3] rounded-[8px] md:aspect-[1204/865]" />
          {events.length > 0 && (
            <>
              <p className="mt-12 text-[34px] font-extrabold leading-tight text-[#CACACA] md:mt-[180px] md:text-[100px]">
                {longDate(content.weddingDate, true)}
              </p>
              <ol className="mt-8 flex flex-col gap-12 md:mt-16 md:gap-20">
                {events.map((event, i) => (
                  <li key={i} className="grid grid-cols-[auto_1fr] gap-4 md:gap-10">
                    <span aria-hidden="true" className="mt-2 h-4 w-4 rounded-full border-4 border-[#6B6B6B] md:mt-4 md:h-6 md:w-6" />
                    <div>
                      <h3 className="text-[24px] font-medium md:text-[48px]" style={sans}>
                        {event.title}
                      </h3>
                      {filled(event.note) && (
                        <p className="mt-4 text-[15px] font-light leading-relaxed md:text-[24px]">{event.note}</p>
                      )}
                      {filled(event.time) && (
                        <p className="mt-6 text-[16px] font-semibold md:text-[24px]">
                          {clockRange(event.time, event.endTime)}
                        </p>
                      )}
                      {filled(event.location) && (
                        <p className="mt-2 text-[15px] md:text-[24px]">Location: {event.location}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </section>

      {/* Contact */}
      {contacts.length > 0 && (
        <section id="contact" className="scroll-mt-4 px-5 py-14 md:py-24">
          <h2 className="text-center text-[28px] md:text-[48px]" style={sans}>
            Contact
          </h2>
          <div className="mx-auto mt-8 grid w-full max-w-[1204px] gap-4 md:grid-cols-3">
            {contacts.map((person, i) => (
              <a
                key={i}
                href={`tel:${person.phone.replace(/\s/g, "")}`}
                className="rounded-[4px] border p-6 text-center transition-opacity hover:opacity-80"
                style={{
                  borderColor: "color-mix(in srgb, var(--c-primary) 60%, transparent)",
                  background: "color-mix(in srgb, var(--c-primary) 8%, transparent)",
                }}
              >
                <p className="text-[16px] font-bold" style={accent}>
                  {person.name}
                </p>
                <p className="mt-2 text-[16px] tracking-[0.15em]" style={accent}>
                  {person.phone}
                </p>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Gallery */}
      {lens.length > 0 && (
        <section id="gallery" className="scroll-mt-4 px-5 py-14 md:py-[100px]">
          <h2 className="mb-8 text-center text-[28px] font-light md:mb-12 md:text-[48px]" style={sans}>
            Through Our Lens
          </h2>
          <div className="mx-auto w-full max-w-[844px]">
            <PhotoGrid photos={lens} />
          </div>
        </section>
      )}

      <Wishlist items={wishlist} gift={content.gifts?.[0]} />

      {closing && (
        <section className="px-5 py-14 md:py-[100px]" style={light}>
          <h2 className="text-center text-[28px] font-semibold md:text-[48px]" style={sans}>
            We Will Be Expecting You
          </h2>
          <div className="relative mx-auto mt-8 aspect-[3/4] w-full max-w-[1111px] overflow-hidden rounded-[10px] md:aspect-[1111/724]">
            <FillImage src={closing} alt={coupleNames(content)} className="object-cover" />
          </div>
        </section>
      )}

      <footer className="px-5 py-14 md:py-20">
        <div className="mx-auto w-fit">
          <p className="text-[20px] font-black md:text-[26px]" style={accentHeading}>
            <span style={headingFont}>{tag}</span>
          </p>
          <p className="text-[40px] font-extrabold leading-[1.3] md:text-[63px]" style={accentHeading}>
            <span style={headingFont}>{names}</span>
          </p>
        </div>
      </footer>
    </main>
  );
}
