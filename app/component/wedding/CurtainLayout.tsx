"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronsDown, MapPin } from "lucide-react";
import { ceremonyDateTime, coupleNames, parseLocalDate } from "@/app/lib/wedding-utils";
import type { TemplateDefinition, ThemeValues, WeddingContent } from "@/app/types/wedding.types";
import {
  CopyButton,
  countdownUnits,
  filled,
  MapPicture,
  PhotoGrid,
  useCountdown,
  Wishlist,
} from "./blocks";
import { FillImage, headingFont, scriptFont } from "./ThemeScope";

/** Red curtain that opens on scroll, then a dark site with gold names */

const cream = { ...headingFont, color: "var(--c-secondary)" } as const;

const gold = {
  ...scriptFont,
  backgroundImage:
    "linear-gradient(180deg, color-mix(in srgb, var(--c-primary) 28%, #fffbe0), var(--c-primary))",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
} as const;

/** 0 at the top of the section, 1 once it has scrolled its full travel */
function useScrollProgress() {
  const ref = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const travel = el.offsetHeight - window.innerHeight;
      const done = travel > 0 ? -el.getBoundingClientRect().top / travel : 0;
      setProgress(Math.min(1, Math.max(0, done)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return { ref, progress };
}

function Names({ content, className = "" }: { content: WeddingContent; className?: string }) {
  return (
    <div className={`relative mx-auto flex w-fit flex-col ${className}`}>
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center text-[2.3em] text-white opacity-[0.08]"
        style={scriptFont}
      >
        Weds
      </span>
      <h1 aria-label={coupleNames(content)} className="relative flex flex-col font-normal leading-[1.35]">
        <span aria-hidden="true" className="self-start pl-[0.15em] pr-[1.6em]" style={gold}>
          {content.partner1}
        </span>
        <span aria-hidden="true" className="self-end pl-[1.6em] pr-[0.2em]" style={gold}>
          {content.partner2}
        </span>
      </h1>
    </div>
  );
}

/** Photo in the gold arch frame. `--w` sets its size. */
function Arch({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  if (!src) return null;
  return (
    <div className={`relative aspect-square w-[var(--w)] shrink-0 ${className}`}>
      <div className="absolute left-[17%] top-[3%] h-[93.5%] w-[67.6%] overflow-hidden rounded-t-full">
        <FillImage src={src} alt={alt} className="object-cover" />
      </div>
      <div className="absolute inset-0">
        <FillImage src="/templates/red-curtain/arch.png" className="object-contain" />
      </div>
    </div>
  );
}

function CountdownAndDate({ content }: { content: WeddingContent }) {
  const countdown = useCountdown(ceremonyDateTime(content));
  const date = parseLocalDate(content.weddingDate);
  const two = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="flex flex-col items-center text-center">
      <div className="grid grid-cols-4 gap-1">
        {countdownUnits(countdown).map(([label, value]) => (
          <div key={label} className="w-[84px] py-2">
            <p className="text-[28px] font-medium leading-[38px]" aria-label={`${value} ${label}`}>
              {value}
            </p>
            <p className="mt-2 text-[14px]">{label}</p>
          </div>
        ))}
      </div>
      {date && (
        <p className="mt-4 text-[14px] tracking-[0.5em] md:mt-6">
          {two(date.getDate())} . {two(date.getMonth() + 1)} . {date.getFullYear()}
        </p>
      )}
      <p className="mt-5 text-[14px] md:text-[16px]">
        {filled(content.city) ? content.city : content.venue}
      </p>
    </div>
  );
}

function Label({ children }: { children: string }) {
  return (
    <p className="text-[15px]" style={{ color: "var(--c-secondary)" }}>
      {children}
    </p>
  );
}

const formatDay = (iso?: string) => {
  const date = iso ? parseLocalDate(iso) : null;
  return date
    ? date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : "";
};

const formatClock = (time?: string) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time ?? "");
  if (!match) return "";
  const hours = Number(match[1]);
  return `${String(hours % 12 || 12).padStart(2, "0")}:${match[2]} ${hours >= 12 ? "PM" : "AM"}`;
};

export default function CurtainLayout({
  content,
  theme,
}: {
  template: TemplateDefinition;
  content: WeddingContent;
  theme: ThemeValues;
}) {
  const { ref, progress } = useScrollProgress();
  const [firstArch, secondArch, storyPhoto] = content.gallery?.loveStory ?? [];
  const lens = (content.gallery?.lens ?? []).filter(Boolean);
  const story = Object.values(content.story ?? {}).filter(filled);
  const events = content.lists?.events ?? [];
  const palette = (content.lists?.palette ?? []).filter((c) => filled(c.color));
  const notes = content.lists?.dressNotes ?? [];
  const questions = (content.lists?.questions ?? []).filter((q) => filled(q.question));
  const contacts = (content.contacts ?? []).filter((c) => filled(c.name) || filled(c.phone));
  const address = [content.venue, content.venueAddress].filter(filled).join(", ");
  const headline = filled(content.tagline) ? content.tagline! : "Two Families,\nOne Story";

  // Fully open at two thirds of the scroll, so the names hold on screen for a moment
  const raised = Math.min(1, progress / 0.65);
  // The curtain stops just short of the edges, as the design leaves a sliver on each side
  const open = raised * 88;
  const fade = Math.max(0, 1 - raised * 2.2);

  return (
    <main style={{ background: "var(--c-bg)", color: "var(--c-text)" }} className="[&_p]:[font-family:var(--f-body)]">
      {/* Curtain, opening onto the names */}
      <section ref={ref} className="relative h-[210svh]">
        <div className="sticky top-0 flex h-[100svh] flex-col items-center overflow-hidden">
          <div
            className="flex h-full w-full flex-col items-center justify-center px-5 [--w:min(370px,92vw,46svh)] md:[--w:min(370px,28vw,48svh)]"
            style={{ opacity: Math.min(1, raised * 1.8) }}
          >
            <p className="text-[14px] font-medium">We are getting married</p>
            <Names content={content} className="my-[2svh] text-[56px] md:text-[min(122px,13svh)]" />
            <div
              className={`flex w-full max-w-[1240px] items-center justify-center gap-4 md:gap-16 ${
                firstArch && secondArch ? "md:justify-between" : ""
              }`}
            >
              <Arch src={secondArch} alt={coupleNames(content)} className="hidden md:block" />
              <div className="hidden md:block">
                <CountdownAndDate content={content} />
              </div>
              <Arch src={firstArch} alt={coupleNames(content)} />
            </div>
          </div>

          {theme.heroBanner &&
            (["left", "right"] as const).map((side) => (
              <div
                key={side}
                aria-hidden="true"
                className={`absolute inset-y-0 w-1/2 overflow-hidden ${side === "left" ? "left-0" : "right-0"}`}
                style={{ transform: `translateX(${side === "left" ? -open : open}%)` }}
              >
                <div className={`absolute inset-y-0 w-[200%] ${side === "left" ? "left-0" : "right-0"}`}>
                  <FillImage src={theme.heroBanner!} priority className="object-cover" />
                </div>
              </div>
            ))}

          <div
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white"
            style={{ opacity: fade }}
          >
            <p
              className="whitespace-pre-line text-[64px] leading-[1.4] drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] md:text-[min(108px,12svh)]"
              style={scriptFont}
            >
              {headline}
            </p>
            <p className="mt-[8svh] text-[14px]">Scroll down to raise the curtain.</p>
            <ChevronsDown className="mt-2 h-4 w-4 animate-bounce motion-reduce:animate-none" />
          </div>
        </div>
      </section>

      {/* Phones get the countdown and second arch below the first screen */}
      <section className="flex flex-col items-center gap-6 px-5 py-10 [--w:min(370px,92vw)] md:hidden">
        <CountdownAndDate content={content} />
        <Arch src={secondArch} alt={coupleNames(content)} />
      </section>

      {/* Our story */}
      {story.length > 0 && (
        <section className="mx-auto grid w-full max-w-[1240px] gap-8 px-5 py-14 md:grid-cols-[1fr_272px_1fr] md:gap-12 md:py-[120px]">
          <h2 className="text-center text-[40px] font-light leading-tight md:max-w-[160px] md:text-left md:text-[64px]" style={cream}>
            Our Story
          </h2>
          {storyPhoto ? (
            <div className="relative mx-auto aspect-[272/345] w-full max-w-[340px] md:max-w-none">
              <FillImage src={storyPhoto} alt="Our story" className="object-cover" />
            </div>
          ) : (
            <span />
          )}
          <div className="flex flex-col gap-5 text-[15px] leading-7 md:text-[16px]">
            {story.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
        </section>
      )}

      {/* The acts */}
      {events.length > 0 && (
        <section className="mx-auto grid w-full max-w-[1240px] gap-10 px-5 py-10 md:grid-cols-3">
          {events.map((event, i) => (
            <div key={i}>
              {filled(event.label) && <Label>{event.label}</Label>}
              <h3 className="mt-3 text-[26px] font-medium md:text-[32px]" style={headingFont}>
                {event.title}
              </h3>
              <p className="mt-3 text-[16px]">{formatDay(event.date)}</p>
              <p className="mt-2 text-[16px]">{formatClock(event.time)}</p>
              {filled(event.location) && <p className="mt-2 text-[15px] opacity-70">{event.location}</p>}
            </div>
          ))}
        </section>
      )}

      {/* Venue */}
      <section className="mx-auto flex w-full max-w-[900px] flex-col items-center px-5 py-14 text-center">
        <MapPin className="h-6 w-6" />
        <h2 className="mt-3 text-[26px] font-medium md:text-[32px]" style={headingFont}>
          Find us here
        </h2>
        <div className="mt-3 flex items-start gap-3">
          <p className="text-[15px] md:text-[16px]">{address}</p>
          <CopyButton value={address} label="venue address" />
        </div>
        <MapPicture address={address} className="mt-8 aspect-[860/487]" />
      </section>

      {/* Gallery */}
      {lens.length > 0 && (
        <section className="mx-auto w-full max-w-[884px] px-5 py-14">
          <div className="mb-8 text-center">
            <Label>Gallery</Label>
            <h2 className="mt-3 text-[26px] font-medium md:text-[32px]" style={headingFont}>
              Through our lens
            </h2>
          </div>
          <PhotoGrid photos={lens} />
        </section>
      )}

      {/* Contact */}
      {contacts.length > 0 && (
        <section className="mx-auto w-full max-w-[1240px] px-5 py-14">
          <div className="text-center">
            <Label>Contact</Label>
            <h2 className="mt-3 text-[26px] font-medium md:text-[32px]" style={headingFont}>
              Get in touch
            </h2>
          </div>
          <div className="mt-10 grid gap-8 text-center md:grid-cols-3 md:text-left">
            {contacts.map((person, i) => (
              <a key={i} href={`tel:${person.phone.replace(/\s/g, "")}`} className="hover:opacity-80">
                <p className="text-[22px] font-light md:text-[32px]">{person.name}</p>
                <p className="mt-2 text-[24px] font-medium md:text-[32px]">{person.phone}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Colour of the day */}
      {(palette.length > 0 || notes.length > 0) && (
        <section className="mx-auto grid w-full max-w-[1240px] items-center gap-10 px-5 py-14 md:grid-cols-[1fr_auto_1fr] md:py-24">
          <h2 className="text-center text-[40px] font-light leading-tight md:max-w-[260px] md:text-left md:text-[64px]" style={cream}>
            Color of the day
          </h2>
          <ul className="flex justify-center gap-8">
            {palette.map((colour, i) => (
              <li key={i} className="flex flex-col items-center gap-3">
                <span className="h-[136px] w-[57px] rounded-full" style={{ background: colour.color }} />
                <span className="text-[14px]">{colour.name}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-8 text-center md:pl-10 md:text-left">
            {notes.map((note, i) => (
              <div key={i}>
                <h3 className="text-[22px] font-medium md:text-[28px]" style={headingFont}>
                  {note.title}
                </h3>
                <p className="mt-3 whitespace-pre-line text-[15px] leading-7">{note.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <Wishlist items={content.lists?.wishlist ?? []} gift={content.gifts?.[0]} />

      {/* Questions */}
      {questions.length > 0 && (
        <section className="mx-auto grid w-full max-w-[1240px] gap-10 px-5 py-14 md:grid-cols-2 md:py-24">
          <h2 className="text-center text-[40px] font-light md:text-left md:text-[64px]" style={cream}>
            Questions?
          </h2>
          <dl className="flex flex-col gap-9">
            {questions.map((item, i) => (
              <div key={i}>
                <dt className="text-[22px] font-medium md:text-[28px]" style={headingFont}>
                  {item.question}
                </dt>
                <dd className="mt-3 text-[15px] leading-7">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <footer className="px-5 py-20">
        <Names content={content} className="text-[56px] md:text-[122px]" />
      </footer>
    </main>
  );
}
