import type { TemplateDefinition } from "@/app/types/wedding.types";
import { listSection, QUESTION_FIELDS } from "./lists";
import { colorControl, essentialsSection, fontControl, VENUE_ADDRESS_FIELD } from "./shared";

const S = "/templates/special-day";
const SAMPLES = "/templates/shared/samples";

export const specialDay: TemplateDefinition = {
  id: "tpl_special_day",
  slug: "special-day",
  name: "Special Day",
  description: "A bold, centred wedding website with the date up front, schedule, location and countdown.",
  tier: "Premium",
  rating: 5,
  layout: "marquee",
  thumbnail: `${S}/thumb.jpg`,
  desktopBanner: `${S}/thumb.jpg`,
  mobileBanner: `${S}/thumb.jpg`,
  features: [],
  exclusiveFeatures: ["Big date over your photos", "Schedule band", "Countdown to the day", "Questions and answers"],
  sections: [
    essentialsSection([
      VENUE_ADDRESS_FIELD,
      { key: "tagline", label: "Short intro", type: "textarea", required: false },
      { key: "rsvpLink", label: "RSVP link", type: "url", required: false },
    ]),
    { kind: "styling", id: "styling", label: "Styling", logo: true },
    listSection("events", "Schedule", "Event", 6, [
      { key: "title", label: "Event name", type: "text", required: true },
      { key: "time", label: "Time", type: "time" },
    ]),
    listSection("questions", "Questions", "Question", 8, QUESTION_FIELDS),
    {
      kind: "gallery",
      id: "gallery",
      label: "Gallery",
      heroBanner: false,
      loveStory: 4,
      loveStoryLabel: "Centre photo, two side photos, location photo",
      lens: 0,
    },
  ],
  customizationSchema: {
    colors: [
      colorControl("primary", "Schedule band", ["#4B4242", "#2F3B36", "#3B2F4B"]),
      colorControl("secondary", "Questions band", ["#090909", "#2A2523", "#1E2B27"]),
      colorControl("heroText", "Questions heading", ["#FFFEE2", "#FFFFFF", "#F4D7DC"]),
    ],
    fonts: [
      fontControl("headingFont", "Heading font", ["namdhinggo", "playfair", "cormorant"]),
      fontControl("bodyFont", "Body font", ["montserrat", "lato", "dmSans"]),
    ],
    heroBanner: false,
    defaults: {
      primary: "#4B4242",
      secondary: "#090909",
      background: "#FFFFFF",
      text: "#000000",
      heroTint: "#000000",
      heroText: "#FFFEE2",
      headingFont: "namdhinggo",
      scriptFont: "namdhinggo",
      bodyFont: "montserrat",
      heroBanner: null,
    },
  },
  mock: {
    partner1: "John",
    partner2: "Mary",
    weddingDate: "2027-09-18",
    ceremonyTime: "11:00",
    venue: "The Grand Hall",
    venueAddress: "4 Marina Road, Lagos",
    tagline: "We're getting married and we'd love you to celebrate it with us.",
    rsvpLink: "https://example.com/rsvp",
    gallery: {
      loveStory: [`${SAMPLES}/grey-couple.jpg`, `${SAMPLES}/piggyback.jpg`, `${SAMPLES}/flower-portrait.jpg`, `${SAMPLES}/woods-couple.jpg`],
    },
    lists: {
      events: [
        { title: "Ceremony", time: "11:00" },
        { title: "Photos", time: "13:00" },
        { title: "Reception", time: "15:00" },
        { title: "Dancing", time: "19:00" },
      ],
      questions: [
        { question: "Where do I park?", answer: "Free parking is available behind the hall." },
        { question: "Are children welcome?", answer: "We love your little ones, and a play corner will be set up." },
        { question: "What should I wear?", answer: "Smart, with a touch of colour." },
        { question: "When should I RSVP?", answer: "Please reply by 1 August using the RSVP link." },
      ],
    },
  },
};
