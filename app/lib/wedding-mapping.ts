/**
 * The editor's content (WeddingContent) ↔ the wedding's columns on the backend.
 *
 *   partner1 / partner2          ↔ groom / bride (+ coupleDisplayNames "Groom & Bride")
 *   weddingDate, ceremonyTime    ↔ weddingDate, weddingTime
 *   venue ("Venue & address")    ↔ weddingLocation
 *   hashtag (also the tagline)   ↔ hashtag
 *   aboutText (welcome message)  ↔ aboutText
 *   logo                         ↔ logo
 *   story.intro / whereItBegan / firstDate / proposal ↔ story / whereItBegan / firstDate / theProposal
 *   contacts                     ↔ contactInfo
 *   gallery.loveStory + lens     ↔ gallery (love-story photos first, then the rest)
 */
import type { ApiWedding, WeddingContentInput } from "@/app/types/wedding-api.types";
import type { TemplateDefinition, WeddingContent } from "@/app/types/wedding.types";
import { hasSection } from "./wedding-utils";

const text = (value: string | null | undefined) => value?.trim() ?? "";

/** "2026-12-15T00:00:00.000Z" or "2026-12-15" → "2026-12-15" */
const dateOnly = (value: string | null | undefined) => (value ? value.slice(0, 10) : "");

/** "1970-01-01T14:00:00.000Z", "14:00:00" or "14:00" → "14:00" */
function timeOnly(value: string | null | undefined): string {
  if (!value) return "";
  const match = value.match(/(?:T|^)(\d{2}:\d{2})/);
  return match ? match[1] : "";
}

/** A saved wedding → the editor's content */
export function weddingToContent(wedding: ApiWedding, design: TemplateDefinition): WeddingContent {
  const content: WeddingContent = {
    partner1: wedding.groom ?? "",
    partner2: wedding.bride ?? "",
    weddingDate: dateOnly(wedding.weddingDate),
    ceremonyTime: timeOnly(wedding.weddingTime),
    venue: wedding.weddingLocation ?? "",
  };
  if (wedding.hashtag) content.hashtag = wedding.hashtag;
  if (wedding.aboutText) content.aboutText = wedding.aboutText;
  if (wedding.logo) content.logo = wedding.logo;

  const story: Record<string, string> = {};
  if (wedding.story) story.intro = wedding.story;
  if (wedding.whereItBegan) story.whereItBegan = wedding.whereItBegan;
  if (wedding.firstDate) story.firstDate = wedding.firstDate;
  if (wedding.theProposal) story.proposal = wedding.theProposal;
  if (Object.keys(story).length) content.story = story;

  if (wedding.contactInfo?.length) content.contacts = wedding.contactInfo.map((c) => ({ name: c.name, phone: c.phone }));

  const photos = (wedding.gallery ?? []).filter(Boolean);
  if (photos.length) {
    const loveStorySlots = hasSection(design, "gallery")?.loveStory ?? 0;
    content.gallery = { loveStory: photos.slice(0, loveStorySlots), lens: photos.slice(loveStorySlots) };
  }
  return content;
}

/**
 * The editor's content → the POST/PATCH body.
 * Empty text is sent as "" so a cleared field is cleared on the backend; date and time are
 * only sent when filled, since the backend checks their format. On create, empties are left out.
 * The logo must be a URL, so an empty one is left out unless it's removing `savedLogo`.
 */
export function contentToWeddingInput(
  content: WeddingContent,
  { forCreate = false, savedLogo }: { forCreate?: boolean; savedLogo?: string | null } = {}
): WeddingContentInput {
  const groom = text(content.partner1);
  const bride = text(content.partner2);
  const story = content.story ?? {};

  const input: WeddingContentInput = {
    groom,
    bride,
    coupleDisplayNames: [groom, bride].filter(Boolean).join(" & "),
    weddingLocation: text(content.venue),
    hashtag: text(content.hashtag),
    aboutText: text(content.aboutText),
    story: text(story.intro),
    whereItBegan: text(story.whereItBegan),
    firstDate: text(story.firstDate),
    theProposal: text(story.proposal),
    // A contact is kept once it has a name or a phone number
    contactInfo: (content.contacts ?? [])
      .map((c) => ({ name: text(c.name), phone: text(c.phone) }))
      .filter((c) => c.name || c.phone),
    gallery: [...(content.gallery?.loveStory ?? []), ...(content.gallery?.lens ?? [])].filter(Boolean),
  };
  const logo = text(content.logo);
  if (logo || savedLogo) input.logo = logo;
  if (text(content.weddingDate)) input.weddingDate = text(content.weddingDate);
  if (text(content.ceremonyTime)) input.weddingTime = text(content.ceremonyTime);

  if (forCreate) {
    for (const key of Object.keys(input) as (keyof WeddingContentInput)[]) {
      const value = input[key];
      if (value === "" || (Array.isArray(value) && value.length === 0)) delete input[key];
    }
  }
  return input;
}
