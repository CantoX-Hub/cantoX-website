"use client";

import { Flower2, Gem, Heart, Wine } from "lucide-react";
import { coupleNames, formatLongDate, formatTime } from "@/app/lib/wedding-utils";
import type { TemplateDefinition, ThemeValues, WeddingContent } from "@/app/types/wedding.types";
import { Faq, filled, fluid, mapsSearch, SiteNav } from "./blocks";
import { FillImage, headingFont, scriptFont } from "./ThemeScope";

/** White page, a full-width cover, icon highlights, photo rows and a dark questions band */

const ICONS = [Heart, Flower2, Gem, Wine];
const ink = { color: "var(--c-primary)" } as const;

function Pictures({ photos, ratio, className = "" }: { photos: string[]; ratio: string; className?: string }) {
  const list = photos.filter(Boolean);
  if (!list.length) return null;
  return (
    <div className={`grid gap-2.5 ${list.length > 1 ? "sm:grid-cols-3" : ""} ${className}`}>
      {list.map((src, i) => (
        <div key={i} className="relative w-full" style={{ aspectRatio: ratio }}>
          <FillImage src={src} alt={`Photo ${i + 1}`} className="object-cover" />
        </div>
      ))}
    </div>
  );
}

export default function CeremonyLayout({
  content,
}: {
  template: TemplateDefinition;
  content: WeddingContent;
  theme: ThemeValues;
}) {
  const photos = content.gallery?.loveStory ?? [];
  const cover = photos[0];
  const wide = photos[7];
  const story = Object.values(content.story ?? {}).filter(filled);
  const highlights = (content.lists?.highlights ?? []).filter((h) => filled(h.title));
  const questions = (content.lists?.questions ?? []).filter((q) => filled(q.question));
  const names = coupleNames(content);
  const hasStory = story.length > 0 || highlights.length > 0;

  const links = [
    { id: "top", label: "Welcome", show: true },
    { id: "story", label: "Our Story", show: hasStory },
    { id: "schedule", label: "Schedule", show: true },
    { id: "faq", label: "Questions", show: questions.length > 0 },
  ].filter((link) => link.show);

  return (
    <main id="top" style={{ background: "var(--c-bg)", color: "var(--c-primary)" }} className="overflow-x-clip [&_p]:[font-family:var(--f-body)]">
      <header className="relative flex items-center justify-between gap-6 px-5 py-4 md:px-12 md:py-6" style={{ fontFamily: "var(--f-body)" }}>
        <div className="flex flex-col items-start">
          {content.logo ? (
            <span className="relative block h-12 w-32">
              <FillImage src={content.logo} alt="Logo" className="object-contain object-left" />
            </span>
          ) : (
            <>
              <span className="text-[26px] leading-tight md:text-[32px]" style={scriptFont}>
                {names}
              </span>
              {filled(content.tagline) && <span className="text-[12px] uppercase tracking-[0.2em]">{content.tagline}</span>}
            </>
          )}
        </div>
        <SiteNav links={links} className="gap-x-8 text-[16px] lg:gap-x-12 lg:text-[18px]" />
      </header>

      {cover && (
        <div className="relative aspect-[4/3] w-full md:aspect-[1440/1024]">
          <FillImage src={cover} alt={names} priority className="object-cover object-[50%_30%]" />
        </div>
      )}

      {hasStory && (
        <section id="story" className="mx-auto w-full max-w-[973px] scroll-mt-4 px-6 py-14 text-center md:py-24">
          <h2 className="font-normal" style={{ ...headingFont, fontSize: fluid(24, 1.94, 28) }}>
            Our Story
          </h2>
          <span aria-hidden="true" className="mx-auto mt-3 block h-1 w-1 rounded-full bg-current" />
          {story.map((text, i) => (
            <p key={i} className="mt-8 font-medium leading-[1.8]" style={{ fontSize: fluid(15, 1.25, 18) }}>
              {text}
            </p>
          ))}
          {highlights.length > 0 && (
            <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
              {highlights.map((item, i) => {
                const Icon = ICONS[i % ICONS.length];
                return (
                  <li key={i} className="flex flex-col items-center gap-3">
                    <Icon aria-hidden="true" className="h-8 w-8 text-[#B5694A]" strokeWidth={1.4} />
                    <h3 className="font-semibold uppercase leading-tight" style={{ fontSize: fluid(16, 1.74, 25) }}>
                      {item.title}
                    </h3>
                    {filled(item.text) && <p className="text-[14px] leading-6">{item.text}</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      <Pictures photos={photos.slice(1, 4)} ratio="445 / 503" className="px-2.5 md:px-10" />

      <section id="schedule" className="mx-auto grid w-full max-w-[1360px] scroll-mt-4 gap-10 px-6 py-14 md:grid-cols-[minmax(0,479px)_1fr] md:items-center md:gap-11 md:py-24">
        <div>
          <p className="uppercase" style={{ fontSize: fluid(16, 1.94, 28) }}>
            Schedule
          </p>
          <h2 className="mt-4 font-normal leading-tight" style={{ ...headingFont, fontSize: fluid(36, 4.1, 59) }}>
            Wedding details
          </h2>
          <dl className="mt-8 flex flex-col gap-6 text-[16px] font-medium md:text-[18px]">
            <div>
              <dt className="text-[14px] uppercase tracking-wide opacity-70">Time</dt>
              <dd className="mt-1">{content.ceremonyTime ? formatTime(content.ceremonyTime) : ""}</dd>
            </div>
            <div>
              <dt className="text-[14px] uppercase tracking-wide opacity-70">Date</dt>
              <dd className="mt-1">{formatLongDate(content.weddingDate)}</dd>
            </div>
            <div>
              <dt className="text-[14px] uppercase tracking-wide opacity-70">Venue</dt>
              <dd className="mt-1">
                {content.venue}
                {filled(content.venueAddress) && (
                  <a
                    href={mapsSearch(`${content.venue}, ${content.venueAddress}`)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 block text-[15px] underline underline-offset-4 hover:opacity-70"
                  >
                    {content.venueAddress}
                  </a>
                )}
              </dd>
            </div>
          </dl>
        </div>
        <Pictures photos={photos.slice(4, 7)} ratio="270 / 382" />
      </section>

      {wide && (
        <div className="relative aspect-[3/2] w-full md:aspect-[1440/454]">
          <FillImage src={wide} alt="Photo" className="object-cover object-[50%_35%]" />
        </div>
      )}

      <Faq items={questions} />

      <section className="px-6 py-16 text-center md:py-28">
        <p className="leading-tight" style={{ ...scriptFont, ...ink, fontSize: fluid(52, 10.9, 157) }}>
          {names}
        </p>
        {filled(content.tagline) && (
          <p className="mt-4" style={{ fontSize: fluid(18, 2.7, 39) }}>
            {content.tagline}
          </p>
        )}
      </section>
    </main>
  );
}
