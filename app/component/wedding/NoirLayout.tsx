"use client";

import { ceremonyDateTime, coupleNames, formatLongDate, formatTime } from "@/app/lib/wedding-utils";
import type { TemplateDefinition, ThemeValues, WeddingContent } from "@/app/types/wedding.types";
import { countdownUnits, filled, fluid, initials, mapsSearch, SiteNav, useCountdown } from "./blocks";
import { FillImage, headingFont } from "./ThemeScope";

/** Black cover with stacked names, venue card, countdown, dress code and a boxed programme */

const dark = { background: "var(--c-secondary)", color: "var(--c-hero-text)" } as const;

function Photo({ src, alt, fit = "object-[50%_35%]", className = "" }: { src?: string; alt: string; fit?: string; className?: string }) {
  if (!src) return null;
  return (
    <div className={`relative w-full overflow-hidden ${className}`}>
      <FillImage src={src} alt={alt} className={`object-cover ${fit}`} />
    </div>
  );
}

export default function NoirLayout({
  content,
}: {
  template: TemplateDefinition;
  content: WeddingContent;
  theme: ThemeValues;
}) {
  const [hero, band, circle, dress, closing] = content.gallery?.loveStory ?? [];
  const events = (content.lists?.events ?? []).filter((e) => filled(e.title) || filled(e.time));
  const palette = (content.lists?.palette ?? []).filter((c) => filled(c.color));
  const story = Object.values(content.story ?? {}).filter(filled);
  const countdown = useCountdown(ceremonyDateTime(content));
  const names = coupleNames(content);
  const hasDress = filled(content.colourScheme) || palette.length > 0 || !!dress;
  const address = filled(content.venueAddress) ? content.venueAddress : undefined;

  const links = [
    { id: "top", label: "Welcome", show: true },
    { id: "venue", label: "Venue", show: true },
    { id: "countdown", label: "Countdown", show: true },
    { id: "dress", label: "Dress code", show: hasDress },
    { id: "schedule", label: "Programme", show: events.length > 0 },
  ].filter((link) => link.show);

  return (
    <main id="top" style={{ background: "var(--c-bg)", color: "var(--c-text)" }} className="overflow-x-clip [&_p]:[font-family:var(--f-body)]">
      <section className="relative flex min-h-[560px] flex-col justify-end md:aspect-[1440/900] md:min-h-0" style={dark}>
        {hero && <FillImage src={hero} alt={names} priority className="object-cover object-[50%_12%] opacity-60" />}
        <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 md:px-14" style={{ fontFamily: "var(--f-body)" }}>
          <span className="text-[16px] font-medium tracking-[0.2em]">{initials(content.partner1, content.partner2).replace("&", " & ")}</span>
          <SiteNav links={links} className="gap-x-8 text-[16px] lg:gap-x-12" />
        </header>
        <div className="relative px-6 pb-14 text-center md:pb-24">
          <h1 className="font-medium leading-[0.95]" style={{ ...headingFont, fontSize: fluid(56, 10.4, 150) }}>
            {content.partner1}
            <span className="block" style={{ fontSize: "0.5em" }}>
              &amp;
            </span>
            {content.partner2}
          </h1>
          <p className="mt-6 text-[16px] uppercase tracking-[0.25em] md:text-[20px]">{formatLongDate(content.weddingDate)}</p>
        </div>
      </section>

      {(filled(content.tagline) || story.length > 0) && (
        <section className="mx-auto max-w-[860px] px-6 py-16 text-center md:py-28">
          {filled(content.tagline) && (
            <p className="whitespace-pre-line font-semibold leading-snug" style={{ fontSize: fluid(20, 2.2, 32) }}>
              {content.tagline}
            </p>
          )}
          {story.map((text, i) => (
            <p key={i} className="mt-6 text-[16px] leading-8 md:text-[18px]">
              {text}
            </p>
          ))}
        </section>
      )}

      <Photo src={band} alt="Photo" className="aspect-[3/2] md:aspect-[1440/520]" />

      <section id="venue" className="scroll-mt-4 px-6 py-16 md:py-28">
        <div className="relative mx-auto grid max-w-[1100px] items-center gap-10 border border-current p-8 shadow-[10px_10px_0_var(--c-secondary)] md:grid-cols-[1fr_auto] md:gap-16 md:p-16">
          <div>
            <p className="text-[14px] uppercase tracking-[0.25em]">Venue</p>
            <h2 className="mt-4 font-medium leading-tight" style={{ ...headingFont, fontSize: fluid(36, 5.2, 72) }}>
              {content.venue}
            </h2>
            {address && <p className="mt-4 max-w-[420px] text-[16px] leading-7">{address}</p>}
            <p className="mt-4 text-[16px]">
              {formatLongDate(content.weddingDate)}
              {content.ceremonyTime ? ` at ${formatTime(content.ceremonyTime)}` : ""}
            </p>
            <a
              href={mapsSearch(address ? `${content.venue}, ${address}` : content.venue)}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex h-[50px] items-center justify-center rounded-full px-9 text-[16px] font-medium transition-opacity hover:opacity-80"
              style={{ ...dark, fontFamily: "var(--f-body)" }}
            >
              Open map
            </a>
          </div>
          {circle && (
            <div className="relative mx-auto aspect-square w-[min(70vw,320px)] overflow-hidden rounded-full">
              <FillImage src={circle} alt={content.venue} className="object-cover" />
            </div>
          )}
        </div>
      </section>

      <section id="countdown" className="scroll-mt-4 px-6 py-16 text-center md:py-24" style={dark}>
        <p className="text-[14px] uppercase tracking-[0.25em] md:text-[18px]">Counting down to the day</p>
        <ul className="mx-auto mt-10 flex max-w-[1000px] justify-center gap-4 md:gap-12">
          {countdownUnits(countdown).map(([label, value], i) => (
            <li key={label} className="min-w-[64px] md:min-w-[160px]" style={{ opacity: i === 3 ? 0.4 : 1 }}>
              <p className="leading-none" style={{ ...headingFont, fontSize: fluid(40, 8.3, 120) }}>
                {value}
              </p>
              <p className="mt-3 text-[12px] uppercase tracking-[0.2em] md:text-[16px]">{label}</p>
            </li>
          ))}
        </ul>
      </section>

      {hasDress && (
        <section id="dress" className="mx-auto grid max-w-[1240px] scroll-mt-4 items-center gap-10 px-6 py-16 md:grid-cols-2 md:gap-16 md:py-28">
          <div>
            <h2 className="font-medium uppercase leading-[0.95]" style={{ ...headingFont, fontSize: fluid(56, 11.1, 160) }}>
              Dress code
            </h2>
            {filled(content.colourScheme) && <p className="mt-6 max-w-[460px] whitespace-pre-line text-[16px] leading-7 md:text-[18px]">{content.colourScheme}</p>}
            {palette.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-6">
                {palette.map((colour, i) => (
                  <li key={i} className="flex flex-col items-center gap-2">
                    <span className="h-14 w-14 rounded-full border border-current" style={{ background: colour.color }} />
                    <span className="text-[14px]">{colour.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Photo src={dress} alt="Dress code" className="mx-auto aspect-[3/4] max-w-[520px]" />
        </section>
      )}

      {events.length > 0 && (
        <section id="schedule" className="scroll-mt-4 px-6 pb-16 md:pb-28">
          <div className="mx-auto max-w-[1100px] border border-current p-6 md:p-14">
            <h2 className="text-center font-medium" style={{ ...headingFont, fontSize: fluid(36, 5.2, 72) }}>
              Programme
            </h2>
            <ul className="mt-10 grid gap-4 md:grid-cols-2">
              {events.map((event, i) => (
                <li key={i} className="border border-current p-5 md:p-7">
                  <p className="text-[14px] uppercase tracking-[0.2em]">{event.time ? formatTime(event.time) : ""}</p>
                  <h3 className="mt-2 font-medium" style={{ ...headingFont, fontSize: fluid(24, 2.5, 36) }}>
                    {event.title}
                  </h3>
                  {filled(event.note) && <p className="mt-2 text-[15px] leading-6">{event.note}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="px-6 py-14 text-center md:py-24">
        <p className="font-medium leading-none" style={{ ...headingFont, fontSize: fluid(64, 14, 200) }}>
          {initials(content.partner1, content.partner2).replace("&", " & ")}
        </p>
      </section>
      <Photo src={closing} alt="Photo" fit="object-[50%_22%]" className="aspect-[3/2] md:aspect-[1440/520]" />
    </main>
  );
}
