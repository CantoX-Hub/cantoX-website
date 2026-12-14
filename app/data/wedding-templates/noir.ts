import type { TemplateDefinition } from "@/app/types/wedding.types";
import { listSection } from "./lists";
import { colorControl, essentialsSection, fontControl, VENUE_ADDRESS_FIELD } from "./shared";

const N = "/templates/noir";
const SAMPLES = "/templates/shared/samples";

export const noir: TemplateDefinition = {
  id: "tpl_noir",
  slug: "noir",
  name: "Noir",
  description: "A black-and-white wedding website with stacked names, venue card, dress code and programme.",
  tier: "Premium",
  rating: 5,
  layout: "noir",
  thumbnail: `${N}/thumb.jpg`,
  desktopBanner: `${N}/thumb.jpg`,
  mobileBanner: `${N}/thumb.jpg`,
  features: [],
  exclusiveFeatures: ["Full-screen cover with stacked names", "Venue card with map link", "Countdown to the day", "Dress code and colours", "Boxed programme"],
  sections: [
    essentialsSection([
      VENUE_ADDRESS_FIELD,
      { key: "tagline", label: "Opening line", type: "textarea", required: false },
      { key: "colourScheme", label: "Dress code", type: "textarea", required: false, placeholder: "Black tie, with a touch of gold" },
    ]),
    { kind: "styling", id: "styling", label: "Styling", logo: false },
    { kind: "story", id: "story", label: "Your story", blocks: [{ key: "story", label: "Our story" }] },
    listSection("palette", "Colours of the day", "Colour", 5, [
      { key: "name", label: "Colour name", type: "text", required: true },
      { key: "color", label: "Colour", type: "color", required: true },
    ]),
    listSection("events", "Programme", "Event", 6, [
      { key: "title", label: "Event name", type: "text", required: true },
      { key: "time", label: "Time", type: "time" },
      { key: "note", label: "Note", type: "textarea" },
    ]),
    {
      kind: "gallery",
      id: "gallery",
      label: "Gallery",
      heroBanner: false,
      loveStory: 5,
      loveStoryLabel: "Cover, wide photo, venue circle, dress code photo, closing photo",
      lens: 0,
    },
  ],
  customizationSchema: {
    colors: [
      colorControl("text", "Text color", ["#000000", "#1F1F1F", "#2B2B2B"]),
      colorControl("secondary", "Dark sections", ["#000000", "#14181F", "#1E1A14"]),
    ],
    fonts: [
      fontControl("headingFont", "Heading font", ["cormorantUpright", "cormorant", "playfair"]),
      fontControl("bodyFont", "Body font", ["montserrat", "lato", "dmSans"]),
    ],
    heroBanner: false,
    defaults: {
      primary: "#000000",
      secondary: "#000000",
      background: "#FFFFFF",
      text: "#000000",
      heroTint: "#000000",
      heroText: "#FFFFFF",
      headingFont: "cormorantUpright",
      scriptFont: "cormorantUpright",
      bodyFont: "montserrat",
      heroBanner: null,
    },
  },
  mock: {
    partner1: "Alina",
    partner2: "Maksim",
    weddingDate: "2027-10-09",
    ceremonyTime: "16:00",
    venue: "The Obsidian Hall",
    venueAddress: "8 Lakeview Drive, Lagos",
    tagline: "Join us for an evening of candlelight, music and a little black tie.",
    colourScheme: "Black tie. Dark, rich colours are welcome, and please leave the white to the bride.",
    story: {
      story:
        "Two people, one rainy evening and a shared umbrella. What started as a walk to the station turned into dinner, then into years. We can't wait to celebrate with the people who matter most.",
    },
    gallery: {
      loveStory: [`${SAMPLES}/flower-portrait.jpg`, `${SAMPLES}/orange-seated.jpg`, `${SAMPLES}/woods-couple.jpg`, `${SAMPLES}/white-backdrop-couple.jpg`, `${SAMPLES}/grey-couple.jpg`],
    },
    lists: {
      palette: [
        { name: "Black", color: "#0A0A0A" },
        { name: "Charcoal", color: "#3A3A3C" },
        { name: "Gold", color: "#B8963E" },
        { name: "Ivory", color: "#F5F0E1" },
      ],
      events: [
        { title: "Guest arrival", time: "15:30", note: "Welcome drinks on the terrace." },
        { title: "Ceremony", time: "16:00", note: "Vows in the main hall." },
        { title: "Dinner", time: "18:00", note: "A four-course meal with toasts." },
        { title: "First dance", time: "20:00", note: "Followed by an open floor." },
      ],
    },
  },
};
