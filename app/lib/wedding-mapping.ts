/**
 * The editor's content (WeddingContent) ↔ the wedding's columns on the backend.
 */
import type { ApiWedding, WeddingContentInput } from "@/app/types/wedding-api.types";
import type { TemplateDefinition, WeddingContent } from "@/app/types/wedding.types";
import { hasSection } from "./wedding-utils";

const text = (value: string | null | undefined) => value?.trim() ?? "";

const dateOnly = (value: string | null | undefined) => (value ? value.slice(0, 10) : "");

function timeOnly(value: string | null | undefined): string {
  if (!value) return "";
  const match = value.match(/(?:T|^)(\d{2}:\d{2})/);
  return match ? match[1] : "";
}

/* ---------- Gallery positions ---------- */

/**
 * The backend keeps photos as one list of links, so each link carries its own place as a fragment:
 *   https://…/photo.jpg#photo=slate-blue.lens-2
 * Browsers never send a fragment to the image host, and it's taken off again on load.
 * The design's slug is included because places only mean something on the design they were picked for.
 */
type GalleryGroup = "loveStory" | "lens";
const PLACE = /#photo=([a-z0-9-]+)\.(loveStory|lens)-(\d{1,2})$/;

function galleryToLinks(gallery: WeddingContent["gallery"], design: Pick<TemplateDefinition, "slug">): string[] {
  const group = (name: GalleryGroup) =>
    (gallery?.[name] ?? []).flatMap((src, i) => (src ? [`${src.replace(PLACE, "")}#photo=${design.slug}.${name}-${i}`] : []));
  return [...group("loveStory"), ...group("lens")];
}

function linksToGallery(links: string[], design: TemplateDefinition): { loveStory: string[]; lens: string[] } {
  const photos = links.map((link) => ({ src: link.replace(PLACE, ""), place: PLACE.exec(link) }));
  const slots = hasSection(design, "gallery")?.loveStory ?? 0;

  // Saved before places existed, or on another design: fill the spots in order
  if (!photos.every(({ place }) => place?.[1] === design.slug)) {
    const all = photos.map((photo) => photo.src);
    return { loveStory: all.slice(0, slots), lens: all.slice(slots) };
  }

  const gallery: Record<GalleryGroup, string[]> = { loveStory: [], lens: [] };
  for (const { src, place } of photos) gallery[place![2] as GalleryGroup][Number(place![3])] = src;
  // Empty spots become "", as in the editor
  return { loveStory: Array.from(gallery.loveStory, (src) => src ?? ""), lens: Array.from(gallery.lens, (src) => src ?? "") };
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
  if (photos.length) content.gallery = linksToGallery(photos, design);
  return content;
}

/**
 * The editor's content → the POST/PATCH body.
 * Empty text is sent as "" so a cleared field is cleared on the backend; date and time are
 * only sent when filled, since the backend checks their format. On create, empties are left out.
 * The logo is also only sent when filled: the backend only takes a URL, so it can be replaced but not cleared.
 */
export function contentToWeddingInput(
  content: WeddingContent,
  design: Pick<TemplateDefinition, "slug">,
  { forCreate = false } = {}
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
    contactInfo: (content.contacts ?? [])
      .map((c) => ({ name: text(c.name), phone: text(c.phone) }))
      .filter((c) => c.name || c.phone),
    gallery: galleryToLinks(content.gallery, design),
  };
  if (text(content.logo)) input.logo = text(content.logo);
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
