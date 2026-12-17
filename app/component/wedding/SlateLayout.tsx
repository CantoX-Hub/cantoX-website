"use client";

import { useEffect, useRef, useState } from "react";
import { coupleNames, formatLongDate, formatTime, hasSection } from "@/app/lib/wedding-utils";
import type { ListItem, TemplateDefinition, ThemeValues, WeddingContent } from "@/app/types/wedding.types";
import { filled, fluid, Hanger, mapsSearch, MenuDialog, Pin, safeUrl, scrollToId } from "./blocks";
import { FillImage, headingFont } from "./ThemeScope";

/** Blue on grey: a slideshow under the names, then photos between narrow text sections. Sizes follow the 1440px design. */

const size = {
  names: fluid(40, 4.72, 68),
  nav: fluid(14, 1.39, 20),
  heading: fluid(38, 7, 100),
  body: fluid(15, 2.36, 34),
  title: fluid(20, 3.47, 50),
  small: fluid(14, 1.74, 25),
  label: fluid(16, 2.6, 38),
} as const;

const SLIDE_MS = 5000;

function Heading({ children }: { children: string }) {
  return (
    <h2 className="text-center font-normal leading-tight" style={{ ...headingFont, fontSize: size.heading }}>
      {children}
    </h2>
  );
}

/** Guests can swipe it or pick a slide. It moves on by itself until they do. */
function Slideshow({ photos, alt }: { photos: string[]; alt: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [taken, setTaken] = useState(false);
  const count = photos.length;

  const show = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  useEffect(() => {
    if (count < 2 || paused || taken) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => show((index + 1) % count), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index, count, paused, taken]);

  if (!count) return null;
  return (
    <section
      aria-label="Photo slideshow"
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (el.clientWidth) setIndex(Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth)));
        }}
        onTouchStart={() => setTaken(true)}
        className="flex aspect-[440/502] snap-x snap-mandatory overflow-x-auto overflow-y-hidden md:aspect-[1440/615]"
      >
        {photos.map((src, i) => (
          <div key={`${i}-${src.slice(-24)}`} className="relative h-full w-full shrink-0 snap-center">
            <FillImage src={src} alt={`${alt}, photo ${i + 1}`} priority={i === 0} className="object-cover object-top" />
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className="absolute inset-x-0 bottom-2 flex justify-center md:bottom-6">
          {photos.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Show photo ${i + 1} of ${count}`}
              aria-current={i === index}
              onClick={() => {
                setTaken(true);
                show(i);
              }}
              className="flex h-11 items-center px-1 md:px-2"
            >
              <span
                className="block h-[3px] w-8 rounded-full shadow-[0_0_3px_rgba(0,0,0,0.35)] transition-colors md:h-[5px] md:w-16"
                style={{ background: i === index ? "var(--c-primary)" : "#fff" }}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

/** Edge to edge on phones, inset on desktop */
function Photo({ src, alt }: { src?: string; alt: string }) {
  if (!src) return null;
  return (
    <div className="mx-auto w-full max-w-[973px] md:w-[calc(100%-96px)]">
      <div className="relative aspect-[440/502] md:aspect-[973/565]">
        <FillImage src={src} alt={alt} className="object-cover object-[50%_25%]" />
      </div>
    </div>
  );
}

function PillLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-[44px] items-center justify-center rounded-full border-2 border-current px-7 text-center font-bold transition-opacity hover:opacity-70 md:min-h-[clamp(52px,5.8vw,84px)] md:border-4 md:px-[70px]"
      style={{ fontSize: size.body }}
    >
      {children}
    </a>
  );
}

function ScheduleEvent({ event, hasStay }: { event: ListItem; hasStay: boolean }) {
  return (
    <li className="relative pl-7 md:pl-[77px]">
      <span
        aria-hidden="true"
        className="absolute left-[-6px] top-[calc(var(--title)*0.6-6px)] h-[13px] w-[13px] rounded-full border border-current"
        style={{ background: "var(--c-bg)", ["--title" as string]: size.title }}
      />
      <h3 className="font-normal leading-[1.2]" style={{ fontFamily: "var(--f-body)", fontSize: size.title }}>
        {event.title}
      </h3>
      {filled(event.time) && (
        <p className="mt-2 font-medium md:mt-4" style={{ fontSize: size.small }}>
          {formatTime(event.time)}
        </p>
      )}
      {filled(event.location) && (
        <p className="mt-2 flex max-w-[610px] gap-2 font-medium leading-[1.8] md:mt-4 md:gap-4" style={{ fontSize: size.small }}>
          <Pin />
          <span>{event.location}</span>
        </p>
      )}
      {filled(event.attire) && (
        <p className="mt-1 flex gap-2 font-medium leading-[1.8] md:mt-4 md:gap-4" style={{ fontSize: size.small }}>
          <Hanger />
          <span>{event.attire}</span>
        </p>
      )}
      {filled(event.note) && (
        <p className="mt-1 leading-[1.7] md:mt-4" style={{ fontSize: size.body }}>
          {event.note}
        </p>
      )}
      <div className="mt-1 flex items-center uppercase md:mt-4" style={{ fontSize: fluid(12, 1.74, 25), letterSpacing: "0.14em" }}>
        {hasStay && (
          <button
            type="button"
            onClick={() => scrollToId("stay")}
            className="min-h-[44px] uppercase tracking-[inherit] underline-offset-4 hover:underline"
          >
            Where to stay
          </button>
        )}
        {hasStay && filled(event.location) && <span aria-hidden="true" className="mx-2 h-[1.3em] w-px bg-current md:mx-3" />}
        {filled(event.location) && (
          <a
            href={mapsSearch(event.location)}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[44px] items-center underline-offset-4 hover:underline"
          >
            Directions
          </a>
        )}
      </div>
    </li>
  );
}

export default function SlateLayout({
  template,
  content,
}: {
  template: TemplateDefinition;
  content: WeddingContent;
  theme: ThemeValues;
}) {
  const names = coupleNames(content);
  const storyBlocks = hasSection(template, "story")?.blocks ?? [];
  const story = storyBlocks
    .map((block) => content.story?.[block.key] ?? "")
    .filter(filled);
  const slides = (content.gallery?.loveStory ?? []).filter(Boolean);
  const breaks = content.gallery?.lens ?? [];
  const contacts = (content.contacts ?? []).filter((c) => filled(c.name) || filled(c.phone));
  const hotels = safeUrl(content.hotelsLink);
  const rentals = safeUrl(content.rentalsLink);
  const hasStay = filled(content.stayNote) || !!hotels || !!rentals;

  // A couple's own site has one event, built from the venue and time they saved
  const listed = (content.lists?.events ?? []).filter((e) => filled(e.title));
  const events: ListItem[] = listed.length
    ? listed
    : filled(content.venue)
      ? [{ title: "Ceremony", time: content.ceremonyTime, location: content.venue }]
      : [];

  const links = [
    { id: "welcome", label: "Welcome", show: true },
    { id: "story", label: "Our Story", show: story.length > 0 },
    { id: "schedule", label: "Schedule", show: true },
    { id: "stay", label: "Where to Stay", show: hasStay },
    { id: "rsvp", label: "RSVP", show: contacts.length > 0 },
  ].filter((link) => link.show);

  return (
    <main
      // globals.css sets a font on every <p>; inherit the template's instead
      className="overflow-x-clip [&_p]:[font-family:inherit]"
      style={{ background: "var(--c-bg)", color: "var(--c-primary)" }}
    >
      <header id="welcome" className="pb-7 text-center md:pb-14 md:pt-8">
        <div className="flex justify-start px-1 pt-4 md:hidden">
          <MenuDialog items={links} highlight="var(--c-primary)" />
        </div>
        {content.logo && (
          <span className="relative mx-auto mb-3 block h-12 w-32">
            <FillImage src={content.logo} alt="Logo" className="object-contain" />
          </span>
        )}
        <h1 className="break-words px-5 pt-3 font-normal leading-tight md:pt-0" style={{ ...headingFont, fontSize: size.names }}>
          {names}
        </h1>
        <nav aria-label="Sections" className="mt-8 hidden flex-wrap justify-center gap-x-9 gap-y-2 px-6 md:flex" style={{ fontSize: size.nav }}>
          {links.map((link, i) => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollToId(link.id)}
              // This menu is only at the top of the page, where the guest is on "Welcome"
              className={`border-b-2 pb-0.5 transition-colors hover:border-current ${i === 0 ? "border-current" : "border-transparent"}`}
            >
              {link.label}
            </button>
          ))}
        </nav>
      </header>

      <Slideshow photos={slides} alt={names} />

      {(contacts.length > 0 || filled(content.aboutText)) && (
        <section className="flex flex-col items-center gap-9 px-6 py-12 text-center md:gap-12 md:py-[50px]">
          {contacts.length > 0 && (
            <button
              type="button"
              onClick={() => scrollToId("rsvp")}
              className="h-[46px] w-[130px] rounded-full border-2 border-current text-[23px] font-medium transition-opacity hover:opacity-70 md:h-[57px] md:w-[161px] md:text-[30px]"
            >
              RSVP
            </button>
          )}
          {filled(content.aboutText) && (
            <p className="max-w-[490px] whitespace-pre-line text-[14px] font-medium leading-[1.3] md:text-[16px]">{content.aboutText}</p>
          )}
        </section>
      )}

      <Photo src={breaks[0]} alt={names} />

      {story.length > 0 && (
        <section id="story" className="mx-auto w-full max-w-[1021px] scroll-mt-4 px-9 py-12 md:px-6 md:pb-10 md:pt-12">
          <Heading>Our Story</Heading>
          <div className="mt-9 flex flex-col gap-9 font-medium leading-[1.7] md:mt-8 md:gap-[clamp(40px,6.7vw,97px)]" style={{ fontSize: size.body }}>
            {story.map((text, i) => (
              <p key={i} className="whitespace-pre-line">
                {text}
              </p>
            ))}
          </div>
        </section>
      )}

      <Photo src={breaks[1]} alt={names} />

      <section id="schedule" className="mx-auto w-full max-w-[918px] scroll-mt-4 px-9 py-12 md:px-6">
        <Heading>Schedule</Heading>
        <p className="mt-8 text-center uppercase md:mt-10 md:text-left" style={{ fontSize: size.label, letterSpacing: "0.12em" }}>
          {formatLongDate(content.weddingDate) || "To be announced"}
        </p>
        {events.length > 0 && (
          <ol className="ml-[18px] mt-9 flex flex-col gap-10 border-l border-current md:ml-1.5 md:mt-[clamp(60px,8vw,120px)] md:gap-[clamp(60px,8.5vw,122px)]">
            {events.map((event, i) => (
              <ScheduleEvent key={i} event={event} hasStay={hasStay} />
            ))}
          </ol>
        )}
      </section>

      <Photo src={breaks[2]} alt={names} />

      {hasStay && (
        <section id="stay" className="mx-auto w-full max-w-[1021px] scroll-mt-4 px-9 py-12 text-center md:px-6">
          <Heading>Where to Stay</Heading>
          {filled(content.stayNote) && (
            <p className="mt-9 whitespace-pre-line font-medium leading-[1.7] md:mt-8" style={{ fontSize: size.body }}>
              {content.stayNote}
            </p>
          )}
          <div className="mt-14 flex flex-col gap-12 font-medium md:mt-[clamp(80px,11vw,158px)] md:gap-[clamp(60px,8vw,116px)]" style={{ fontSize: size.body }}>
            {rentals && (
              <div className="flex flex-col items-center gap-4 md:gap-12">
                <p>Browse more vacation rentals</p>
                <PillLink href={rentals}>Explore More Stays</PillLink>
              </div>
            )}
            {hotels && (
              <div className="flex flex-col items-center gap-4 md:gap-12">
                <p>Browse more hotels with our special rates</p>
                <PillLink href={hotels}>Explore More Hotels</PillLink>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Keeps the two photos apart when nothing sits between them */}
      {!hasStay && breaks[2] && breaks[3] && <div className="h-4 md:h-12" />}
      <Photo src={breaks[3]} alt={names} />

      {/* The wishlist will go here */}

      {contacts.length > 0 && (
        <section id="rsvp" className="mx-auto w-full max-w-[800px] scroll-mt-4 px-6 py-12 text-center md:pb-28 md:pt-16">
          <Heading>RSVP</Heading>
          <p className="mt-4 text-[14px] font-medium md:text-[16px]">Call to let us know you’re coming.</p>
          <ul className="mt-8 flex flex-col justify-center gap-4 font-medium md:mt-10 md:flex-row md:gap-8">
            {contacts.map((person, i) => (
              <li key={i} className="flex-1">
                <a
                  href={`tel:${person.phone.replace(/\s/g, "")}`}
                  className="block rounded-[24px] border-2 border-current px-5 py-4 transition-opacity hover:opacity-70"
                >
                  <span className="block text-[18px] font-bold">{person.name}</span>
                  <span className="mt-1 block text-[16px]">{person.phone}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
