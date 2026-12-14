import type { TemplateDefinition } from "@/app/types/wedding.types";
import { listSection, QUESTION_FIELDS } from "./lists";
import { colorControl, essentialsSection, fontControl, VENUE_ADDRESS_FIELD } from "./shared";

const W = "/templates/white-ceremony";
const SAMPLES = "/templates/shared/samples";

export const whiteCeremony: TemplateDefinition = {
  id: "tpl_white_ceremony",
  slug: "white-ceremony",
  name: "White Ceremony",
  description: "A bright, photo-led wedding website with your story, schedule and questions.",
  tier: "Free",
  rating: 4,
  layout: "ceremony",
  thumbnail: `${W}/thumb.jpg`,
  desktopBanner: `${W}/thumb.jpg`,
  mobileBanner: `${W}/thumb.jpg`,
  features: ["Your story with four highlights", "Schedule with a map link", "Questions and answers", "Eight picture slots"],
  exclusiveFeatures: [],
  sections: [
    essentialsSection([
      VENUE_ADDRESS_FIELD,
      { key: "tagline", label: "Closing line", type: "text", required: false, placeholder: "Wedding Ceremony" },
    ]),
    { kind: "styling", id: "styling", label: "Styling", logo: true },
    { kind: "story", id: "story", label: "Your story", blocks: [{ key: "story", label: "Our story" }] },
    listSection("highlights", "Highlights", "Highlight", 4, [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "text", label: "Short text", type: "textarea" },
    ]),
    listSection("questions", "Questions", "Question", 8, QUESTION_FIELDS),
    {
      kind: "gallery",
      id: "gallery",
      label: "Gallery",
      heroBanner: false,
      loveStory: 8,
      loveStoryLabel: "Cover, three story photos, three beside the schedule, one wide photo",
      lens: 0,
    },
  ],
  customizationSchema: {
    colors: [
      colorControl("primary", "Text color", ["#000000", "#2B2B2B", "#4B3B33"]),
      colorControl("secondary", "Questions band", ["#090909", "#2A2523", "#1E2B27"]),
      colorControl("heroText", "Questions heading", ["#FFFEE2", "#FFFFFF", "#F4D7DC"]),
    ],
    fonts: [
      fontControl("scriptFont", "Names font", ["montez", "greatVibes", "pinyon"]),
      fontControl("headingFont", "Heading font", ["sourceSerif", "playfair", "cormorant"]),
      fontControl("bodyFont", "Body font", ["montserrat", "lato", "dmSans"]),
    ],
    heroBanner: false,
    defaults: {
      primary: "#000000",
      secondary: "#090909",
      background: "#FFFFFF",
      text: "#000000",
      heroTint: "#000000",
      heroText: "#FFFEE2",
      headingFont: "sourceSerif",
      scriptFont: "montez",
      bodyFont: "montserrat",
      heroBanner: null,
    },
  },
  mock: {
    partner1: "Bella",
    partner2: "Jude",
    weddingDate: "2027-05-22",
    ceremonyTime: "14:00",
    venue: "Hallow Gardens",
    venueAddress: "12 Oakfield Lane, Lagos",
    tagline: "Wedding Ceremony",
    story: {
      story:
        "We met at a friend's birthday dinner and talked until the restaurant closed. Two years, one very long road trip and a surprise question on a rooftop later, we're getting married, and we'd love for you to be there with us.",
    },
    gallery: {
      loveStory: [
        `${SAMPLES}/orange-seated.jpg`,
        `${SAMPLES}/flower-portrait.jpg`,
        `${SAMPLES}/grey-couple.jpg`,
        `${SAMPLES}/white-backdrop-couple.jpg`,
        `${SAMPLES}/piggyback.jpg`,
        `${SAMPLES}/rings.jpg`,
        `${SAMPLES}/orange-seated.jpg`,
        `${SAMPLES}/woods-couple.jpg`,
      ],
    },
    lists: {
      highlights: [
        { title: "Ceremony", text: "Vows exchanged in the garden at two o'clock." },
        { title: "Reception", text: "Dinner, toasts and an open dance floor." },
        { title: "Photos", text: "Family and friends, straight after the vows." },
        { title: "Toasts", text: "Raise a glass with us as the sun sets." },
      ],
      questions: [
        { question: "What time should I arrive?", answer: "Please be seated by 1:30pm. The ceremony starts at 2:00pm." },
        { question: "Is there parking?", answer: "Yes, free parking is available at the venue." },
        { question: "Can I bring a plus-one?", answer: "Your invitation lists how many seats are reserved for you." },
        { question: "What should I wear?", answer: "Formal attire. We'd love to see you in soft neutrals." },
      ],
    },
  },
};
