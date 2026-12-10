"use client";

import { ceremonyDateTime, coupleNames, formatLongDate, formatTime, parseLocalDate } from "@/app/lib/wedding-utils";
import type { TemplateDefinition, ThemeValues, WeddingContent } from "@/app/types/wedding.types";
import { countdownUnits, Faq, filled, fluid, mapsSearch, safeUrl, SiteNav, useCountdown } from "./blocks";
import { FillImage, headingFont } from "./ThemeScope";

/** Big date over three photos, a dark schedule band, location and a countdown */

const caps = { ...headingFont, textTransform: "uppercase" } as const;

function dotted(iso: string) {
  const date = parseLocalDate(iso);
  if (!date) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getDate())} . ${pad(date.getMonth() + 1)} . ${date.getFullYear()}`;
}

function Band({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-4 px-6 py-20 text-center text-white md:py-40" style={{ background: "var(--c-primary)" }}>
      {children}
    </section>
  );
}

export default function MarqueeLayout({
  content,
}: {
  template: TemplateDefinition;
  content: WeddingContent;
  theme: ThemeValues;
}) {
  const photos = content.gallery?.loveStory ?? [];
  const [centre, left, right, place] = photos;
  const events = (content.lists?.events ?? []).filter((e) => filled(e.title) || filled(e.time));
  const questions = (content.lists?.questions ?? []).filter((q) => filled(q.question));
  const rsvp = safeUrl(content.rsvpLink);
  const countdown = useCountdown(ceremonyDateTime(content));
  const names = coupleNames(content).toUpperCase();

  const links = [
    { id: "top", label: "Welcome", show: true },
    { id: "schedule", label: "Schedule", show: events.length > 0 },
    { id: "location", label: "Location", show: true },
    { id: "faq", label: "Questions", show: questions.length > 0 },
  ].filter((link) => link.show);

  return (
    <main id="top" style={{ background: "var(--c-bg)", color: "var(--c-text)" }} className="overflow-x-clip [&_p]:[font-family:var(--f-body)]">
      <header className="relative grid grid-cols-[auto_1fr_auto] items-center gap-4 px-5 py-5 md:grid-cols-[1fr_auto_1fr] md:px-14" style={{ fontFamily: "var(--f-body)" }}>
        <div className="justify-self-start">
          <SiteNav links={links} className="gap-x-4 text-[15px] lg:gap-x-5 lg:text-[16px] 2xl:gap-x-[34px] 2xl:text-[20px]" />
        </div>
        <h1 className="text-center font-normal leading-tight" style={{ ...headingFont, fontSize: fluid(24, 3.54, 51) }}>
          {content.logo ? (
            <span className="relative mx-auto block h-12 w-32">
              <FillImage src={content.logo} alt={names} className="object-contain" />
            </span>
          ) : (
            names
          )}
        </h1>
        <div className="justify-self-end text-[16px] lg:text-[20px]">
          {rsvp && (
            <a href={rsvp} target="_blank" rel="noreferrer" className="transition-opacity hover:opacity-60">
              RSVP
            </a>
          )}
        </div>
      </header>

      <section className="px-4 pb-16 pt-6 text-center md:pb-28 md:pt-14">
        <div className="relative mx-auto flex max-w-[1330px] items-center justify-center gap-[3vw] py-6">
          {left && (
            <div className="relative hidden aspect-[190/300] w-[13vw] max-w-[190px] self-center sm:block">
              <FillImage src={left} alt="Photo 2" className="object-cover" />
            </div>
          )}
          <div className="relative z-10 aspect-[190/233] w-[56vw] max-w-[380px] sm:w-[26vw]">
            {centre && <FillImage src={centre} alt={coupleNames(content)} priority className="object-cover" />}
            <h2
              className="absolute inset-x-[-40%] top-1/2 -translate-y-1/2 whitespace-nowrap font-semibold leading-none"
              style={{ ...headingFont, fontSize: fluid(34, 8, 115), color: centre ? "#fff" : "var(--c-text)", textShadow: centre ? "0 2px 18px rgba(0,0,0,0.35)" : undefined }}
            >
              {dotted(content.weddingDate)}
            </h2>
          </div>
          {right && (
            <div className="relative hidden aspect-[190/300] w-[13vw] max-w-[190px] self-center sm:block">
              <FillImage src={right} alt="Photo 3" className="object-cover" />
            </div>
          )}
        </div>
        {filled(content.tagline) && (
          <p className="mx-auto mt-10 max-w-[422px] text-[16px] leading-7 md:mt-14 md:text-[18px]">{content.tagline}</p>
        )}
      </section>

      {events.length > 0 && (
        <Band id="schedule">
          <p className="text-[14px] tracking-wide md:text-[20px]" style={caps}>
            Here&apos;s a sneak peek of
          </p>
          <h2 className="mx-auto mt-6 max-w-[914px] font-medium leading-[1.05]" style={{ ...caps, fontSize: fluid(34, 6.94, 100) }}>
            Our special day&apos;s schedule
          </h2>
          <ul className="mx-auto mt-14 grid max-w-[1180px] grid-cols-2 gap-x-4 gap-y-12 md:mt-28 md:grid-cols-4">
            {events.map((event, i) => (
              <li key={i}>
                <p className="font-normal" style={{ ...headingFont, fontSize: fluid(26, 3.47, 50) }}>
                  {event.time ? formatTime(event.time) : ""}
                </p>
                <p className="mt-3 text-[14px] tracking-wide md:text-[20px]" style={caps}>
                  {event.title}
                </p>
              </li>
            ))}
          </ul>
        </Band>
      )}

      <section id="location" className="scroll-mt-4 px-6 pb-16 pt-24 text-center md:pb-28 md:pt-44">
        <div className="mx-auto grid max-w-[1100px] gap-8 md:grid-cols-[1fr_auto_1fr] md:items-center">
          <p className="order-2 mx-auto max-w-[300px] text-[15px] leading-6 md:order-1 md:ml-0 md:text-left">
            {content.venue}
            {filled(content.venueAddress) ? `, ${content.venueAddress}` : ""}
          </p>
          <div className="relative order-1 mx-auto aspect-[476/685] w-[min(78vw,476px)] md:order-2">
            {place ? (
              <FillImage src={place} alt={content.venue} className="object-cover" />
            ) : (
              <div className="absolute inset-0 border border-current opacity-20" />
            )}
            <h2 className="absolute inset-x-[-30%] top-0 -translate-y-[70%] font-medium leading-none" style={{ ...caps, fontSize: fluid(40, 7.5, 108) }}>
              Location
            </h2>
          </div>
          <p className="order-3 mx-auto max-w-[300px] text-[15px] leading-6 md:mr-0 md:text-right">
            {formatLongDate(content.weddingDate)}
            {content.ceremonyTime ? ` at ${formatTime(content.ceremonyTime)}` : ""}
          </p>
        </div>
        <a
          href={rsvp ?? mapsSearch(`${content.venue} ${content.venueAddress ?? ""}`)}
          target="_blank"
          rel="noreferrer"
          className="mt-10 inline-flex h-[54px] items-center justify-center px-8 text-[16px] font-medium uppercase text-white transition-opacity hover:opacity-80 md:text-[20px]"
          style={{ background: "var(--c-text)", fontFamily: "var(--f-body)" }}
        >
          Location &amp; RSVP
        </a>
      </section>

      <Band id="countdown">
        <p className="text-[14px] tracking-wide md:text-[20px]" style={caps}>
          Let the countdown begin
        </p>
        <ul className="mx-auto mt-10 flex max-w-[900px] justify-center gap-5 md:mt-16 md:gap-12">
          {countdownUnits(countdown).map(([label, value]) => (
            <li key={label} className="min-w-[64px] md:min-w-[163px]">
              <p className="font-normal leading-none" style={{ ...headingFont, fontSize: fluid(36, 6.94, 100) }}>
                {value}
              </p>
              <p className="mt-3 text-[12px] tracking-wide md:text-[20px]" style={caps}>
                {label}
              </p>
            </li>
          ))}
        </ul>
      </Band>

      <Faq items={questions} />
    </main>
  );
}
