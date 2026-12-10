"use client";

import { useState } from "react";
import { coupleNames, formatLongDate, formatTime } from "@/app/lib/wedding-utils";
import type { TemplateDefinition, ThemeValues, WeddingContent } from "@/app/types/wedding.types";
import { filled, mapsSearch, safeUrl, scrollToId, Wishlist } from "./blocks";
import { FillImage, headingFont } from "./ThemeScope";

/** Centred header, full-width photos between sections. Sizes follow the 1440px design and scale with the screen */

const ink = { color: "var(--c-primary)" } as const;
const fluid = (min: number, vw: number, max: number) => `clamp(${min}px, ${vw}vw, ${max}px)`;
const size = {
  names: fluid(44, 4.72, 68),
  nav: fluid(14, 1.39, 20),
  heading: fluid(38, 7, 102),
  body: fluid(16, 2.36, 34),
  title: fluid(24, 3.47, 50),
  small: fluid(14, 1.74, 25),
  label: fluid(16, 2.9, 42),
} as const;

const wide = "mx-auto w-full px-6";

function Heading({ children }: { children: string }) {
  return (
    <h2 className="text-center font-normal leading-tight" style={{ ...headingFont, ...ink, fontSize: size.heading }}>
      {children}
    </h2>
  );
}

function Pill({ href, onClick, children }: { href?: string; onClick?: () => void; children: string }) {
  const className =
    "inline-flex items-center justify-center rounded-full border-2 border-current px-8 py-2 text-center font-bold transition-opacity hover:opacity-70 md:px-12";
  const style = { fontSize: size.body, minHeight: 48 } as const;
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className={className} style={style}>
      {children}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={className} style={style}>
      {children}
    </button>
  );
}

function Photo({ src, alt, tall }: { src: string; alt: string; tall?: boolean }) {
  return (
    <div
      className={`relative w-full ${
        tall ? "aspect-[440/502] md:aspect-[1440/565]" : "aspect-[440/293] md:aspect-[1440/550]"
      }`}
    >
      <FillImage src={src} alt={alt} className="object-cover" />
    </div>
  );
}

function Pin() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-[0.35em] h-[1em] w-[1em] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

function Hanger() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-[0.35em] h-[1em] w-[1em] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 8a2.2 2.2 0 1 1 2.2-2.2M12 8v2.2L3 17h18l-9-6.8" />
    </svg>
  );
}

export default function GardenLayout({
  content,
}: {
  template: TemplateDefinition;
  content: WeddingContent;
  theme: ThemeValues;
}) {
  const [menu, setMenu] = useState(false);
  const story = Object.values(content.story ?? {}).filter(filled);
  const questions = (content.lists?.questions ?? []).filter((q) => filled(q.question));
  const events = (content.lists?.events ?? []).filter((e) => filled(e.title));
  const party = (content.lists?.party ?? []).filter((p) => filled(p.name));
  const wishes = (content.lists?.wishlist ?? []).filter((w) => filled(w.name));
  const gift = content.gifts?.[0];
  const contacts = (content.contacts ?? []).filter((c) => filled(c.name) || filled(c.phone));
  const breaks = content.gallery?.lens ?? [];
  const rsvp = safeUrl(content.rsvpLink);
  const hotels = safeUrl(content.hotelsLink);
  const rentals = safeUrl(content.rentalsLink);
  const registry = safeUrl(content.registryLink);
  const cover = content.gallery?.loveStory?.[0];
  const hasStay = filled(content.stayNote) || !!hotels || !!rentals;
  const hasStory = story.length > 0 || questions.length > 0;
  const hasRegistry = filled(content.registryNote) || !!registry;
  const hasWishlist = wishes.length > 0 || (!!gift && filled(gift.value));

  const links = [
    { id: "welcome", label: "Welcome", show: true },
    { id: "story", label: "Our Story", show: hasStory },
    { id: "schedule", label: "Schedule", show: events.length > 0 },
    { id: "stay", label: "Where to Stay", show: hasStay },
    { id: "wishlist", label: "Wishlist", show: hasWishlist },
    { id: "party", label: "Wedding Party", show: party.length > 0 },
    { id: "registry", label: "Registry", show: hasRegistry },
  ].filter((link) => link.show);

  const go = (id: string) => {
    setMenu(false);
    scrollToId(id);
  };

  const photo = (index: number, tall?: boolean) =>
    breaks[index] ? <Photo src={breaks[index]} alt={`Photo ${index + 1}`} tall={tall} /> : null;

  return (
    <main
      style={{ background: "var(--c-bg)", color: "var(--c-primary)" }}
      className="overflow-x-clip [&_p]:[font-family:var(--f-body)]"
    >
      <header className="relative px-6 pb-8 pt-8 text-center md:pb-20 md:pt-6" style={{ fontFamily: "var(--f-body)" }}>
        <button
          type="button"
          aria-label="Menu"
          aria-expanded={menu}
          onClick={() => setMenu((open) => !open)}
          className="absolute left-3 top-6 flex h-11 w-11 items-center justify-center md:hidden"
        >
          <span aria-hidden="true" className="flex flex-col gap-[5px]">
            <span className="block h-[2px] w-6 bg-current" />
            <span className="block h-[2px] w-6 bg-current" />
            <span className="block h-[2px] w-6 bg-current" />
          </span>
        </button>
        {content.logo && (
          <span className="relative mx-auto mb-3 block h-12 w-32">
            <FillImage src={content.logo} alt="Logo" className="object-contain" />
          </span>
        )}
        <h1 className="mx-auto max-w-[520px] font-normal leading-tight md:max-w-none" style={{ ...headingFont, fontSize: size.names }}>
          {coupleNames(content)}
        </h1>
        <nav aria-label="Sections" className="mt-12 hidden flex-wrap justify-center gap-x-8 gap-y-2 md:flex lg:gap-x-12">
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => go(link.id)}
              className="transition-opacity hover:opacity-70"
              style={{ fontSize: size.nav }}
            >
              {link.label}
            </button>
          ))}
        </nav>
        {menu && (
          <nav aria-label="Sections" className="mt-6 flex flex-col items-center gap-1 md:hidden">
            {links.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => go(link.id)}
                className="min-h-[44px] px-4 text-[16px]"
              >
                {link.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      {cover && (
        <div className="relative aspect-[440/293] w-full md:aspect-[1440/550]">
          <FillImage src={cover} alt={coupleNames(content)} priority className="object-cover" />
        </div>
      )}

      <section id="welcome" className="scroll-mt-4 px-6 py-12 text-center md:py-24">
        <p style={{ fontSize: size.small }}>
          {formatLongDate(content.weddingDate)}
          {filled(content.venue) ? ` · ${content.venue}` : ""}
        </p>
        {(rsvp || contacts.length > 0) && (
          <div className="mt-8">
            {rsvp ? <Pill href={rsvp}>RSVP</Pill> : <Pill onClick={() => scrollToId("rsvp")}>RSVP</Pill>}
          </div>
        )}
        {filled(content.tagline) && (
          <p className="mx-auto mt-8 max-w-[440px] text-[14px] md:max-w-[560px] md:text-[16px]">{content.tagline}</p>
        )}
      </section>

      {photo(0)}

      {hasStory && (
        <section id="story" className={`${wide} max-w-[973px] scroll-mt-4 py-14 md:py-24`}>
          <Heading>Our Story</Heading>
          <div className="mt-8 flex flex-col gap-8 font-medium md:mt-14 md:gap-12" style={{ fontSize: size.body, lineHeight: 1.7 }}>
            {story.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
          {questions.length > 0 && (
            <dl className="mt-12 flex flex-col gap-8 md:mt-16" style={{ fontSize: fluid(15, 1.8, 26), lineHeight: 1.7 }}>
              {questions.map((item, i) => (
                <div key={i}>
                  <dt className="font-bold">{item.question}</dt>
                  <dd className="mt-1">{item.answer}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      )}

      {photo(1)}

      {events.length > 0 && (
        <section id="schedule" className={`${wide} max-w-[794px] scroll-mt-4 py-14 md:py-24`}>
          <Heading>Schedule</Heading>
          <p className="mt-6 text-center uppercase md:mt-8" style={{ fontSize: size.label, letterSpacing: "0.14em" }}>
            {formatLongDate(content.weddingDate)}
          </p>
          <ol className="mt-10 flex flex-col gap-14 md:mt-16 md:gap-20">
            {events.map((event, i) => (
              <li key={i} className="grid grid-cols-[auto_1fr] gap-x-4 md:gap-x-6">
                <span aria-hidden="true" className="mt-[0.9em] h-2 w-2 rounded-full border border-current" style={{ fontSize: size.title }} />
                <div>
                  <h3 className="font-normal leading-tight" style={{ fontFamily: "var(--f-body)", fontSize: size.title }}>
                    {event.title}
                  </h3>
                  {filled(event.time) && (
                    <p className="mt-2 font-semibold" style={{ fontSize: size.small }}>
                      {formatTime(event.time)}
                    </p>
                  )}
                  {filled(event.location) && (
                    <p className="mt-3 flex gap-2 font-medium" style={{ fontSize: size.small }}>
                      <Pin />
                      <span>{event.location}</span>
                    </p>
                  )}
                  {filled(event.attire) && (
                    <p className="mt-3 flex gap-2 font-medium" style={{ fontSize: size.small }}>
                      <Hanger />
                      <span>{event.attire}</span>
                    </p>
                  )}
                  {filled(event.note) && (
                    <p className="mt-4 leading-[1.7]" style={{ fontSize: fluid(16, 2.3, 33) }}>
                      {event.note}
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 uppercase" style={{ fontSize: size.small, letterSpacing: "0.12em" }}>
                    {hasStay && (
                      <button type="button" onClick={() => go("stay")} className="underline underline-offset-4 hover:opacity-70">
                        Where to stay
                      </button>
                    )}
                    {filled(event.location) && (
                      <a
                        href={mapsSearch(event.location)}
                        target="_blank"
                        rel="noreferrer"
                        className="underline underline-offset-4 hover:opacity-70"
                      >
                        Directions
                      </a>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {photo(2, true)}

      {hasStay && (
        <section id="stay" className={`${wide} max-w-[968px] scroll-mt-4 py-14 text-center md:py-24`}>
          <Heading>Where to Stay</Heading>
          {filled(content.stayNote) && (
            <p className="mt-8 font-medium md:mt-14" style={{ fontSize: size.body, lineHeight: 1.7 }}>
              {content.stayNote}
            </p>
          )}
          <div className="mt-10 flex flex-col items-center gap-10 md:mt-16">
            {rentals && (
              <div className="flex flex-col items-center gap-4">
                <p className="font-medium" style={{ fontSize: size.body }}>
                  Browse More Vacation Rentals.
                </p>
                <Pill href={rentals}>Explore More Stays</Pill>
              </div>
            )}
            {hotels && (
              <div className="flex flex-col items-center gap-4">
                <p className="font-medium" style={{ fontSize: size.body }}>
                  Browse more hotels with our special rates
                </p>
                <Pill href={hotels}>Explore More Hotels</Pill>
              </div>
            )}
          </div>
        </section>
      )}

      {photo(3, true)}

      <Wishlist themed items={wishes} gift={gift} />

      {party.length > 0 && (
        <section id="party" className={`${wide} max-w-[1072px] scroll-mt-4 py-14 md:py-24`}>
          <Heading>Wedding Party</Heading>
          <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 md:mt-16 md:grid-cols-4 md:gap-x-6">
            {party.map((person, i) => (
              <li key={i}>
                <div className="relative aspect-[260/221] w-full overflow-hidden bg-black/5">
                  {person.photo && <FillImage src={person.photo} alt={person.name} className="object-cover" />}
                </div>
                <p className="mt-3 font-semibold" style={{ fontSize: fluid(16, 1.6, 24) }}>
                  {person.name}
                </p>
                {filled(person.role) && (
                  <p className="mt-1" style={{ fontSize: fluid(14, 1.2, 18) }}>
                    {person.role}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {hasRegistry && (
        <section id="registry" className={`${wide} max-w-[968px] scroll-mt-4 py-14 text-center md:py-24`}>
          <Heading>Registry</Heading>
          {filled(content.registryNote) && (
            <p className="mt-8 font-medium md:mt-14" style={{ fontSize: size.body, lineHeight: 1.7 }}>
              {content.registryNote}
            </p>
          )}
          {registry && (
            <div className="mt-10">
              <Pill href={registry}>Explore Registry</Pill>
            </div>
          )}
        </section>
      )}

      {contacts.length > 0 && (
        <section id="rsvp" className={`${wide} max-w-[640px] scroll-mt-4 py-14 text-center md:py-24`}>
          <Heading>R.S.V.P</Heading>
          <ul className="mt-8 flex flex-col gap-6">
            {contacts.map((person, i) => (
              <li key={i}>
                <p className="font-semibold" style={{ fontSize: size.small }}>
                  {person.name}
                </p>
                <a href={`tel:${person.phone.replace(/\s/g, "")}`} className="mt-1 inline-block" style={{ fontSize: size.small }}>
                  {person.phone}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

    </main>
  );
}
