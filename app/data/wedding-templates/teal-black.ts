import type { TemplateDefinition } from "@/app/types/wedding.types";
import { listSection, SAMPLE_LENS, SAMPLE_WISHLIST, WISHLIST_FIELDS } from "./lists";
import {
  colorControl,
  essentialsSection,
  fontControl,
  HASHTAG_FIELD,
  VENUE_ADDRESS_FIELD,
} from "./shared";

const IS = "/templates/itunu-stephen";

export const tealBlack: TemplateDefinition = {
  id: "tpl_teal_black",
  slug: "teal-and-black",
  name: "Teal & Black",
  description: "A bold wedding website with details, schedule, gallery and wishlist.",
  tier: "Premium",
  rating: 4,
  layout: "modern",
  thumbnail: "/templates/teal-and-black/thumb.jpg",
  desktopBanner: "/templates/teal-and-black/thumb.jpg",
  mobileBanner: "/templates/teal-and-black/thumb.jpg",
  features: [],
  exclusiveFeatures: [
    "Optional logo slot",
    "Countdown to the day",
    "Wedding day schedule",
    "Wishlist and cash gift",
    "13 picture gallery",
  ],
  sections: [
    essentialsSection([
      VENUE_ADDRESS_FIELD,
      HASHTAG_FIELD,
      { key: "tagline", label: "Welcome line", type: "text", required: false },
    ]),
    {
      kind: "fields",
      id: "details",
      label: "Wedding details",
      fields: [
        { key: "colourScheme", label: "Color scheme", type: "text", required: false },
        { key: "securityAccess", label: "Security access", type: "text", required: false },
        { key: "attendancePolicy", label: "Attendance policy", type: "text", required: false },
      ],
    },
    { kind: "styling", id: "styling", label: "Styling", logo: true },
    listSection("events", "Schedule", "Event", 6, [
      { key: "title", label: "Event name", type: "text", required: true },
      { key: "time", label: "Starts", type: "time" },
      { key: "endTime", label: "Ends", type: "time" },
      { key: "location", label: "Location", type: "text" },
      { key: "note", label: "Note", type: "textarea" },
    ]),
    { kind: "contacts", id: "contacts", label: "Contacts", count: 3, required: false },
    listSection("wishlist", "Wishlist", "Item", 12, WISHLIST_FIELDS),
    { kind: "gifts", id: "gifts", label: "Cash gift", count: 1 },
    {
      kind: "gallery",
      id: "gallery",
      label: "Gallery",
      heroBanner: false,
      loveStory: 4,
      loveStoryLabel: "3 cover photos, then the closing photo",
      lens: 13,
    },
  ],
  customizationSchema: {
    colors: [
      colorControl("primary", "Accent color", ["#37D4BC", "#E8B04B", "#E58FA3"]),
      colorControl("background", "Background", ["#000000", "#0D1B3E", "#1F1014"]),
    ],
    fonts: [
      fontControl("headingFont", "Names font", ["playfair", "sourceSerif", "cinzel"]),
      fontControl("bodyFont", "Body font", ["manrope", "inter", "lato"]),
    ],
    heroBanner: false,
    defaults: {
      primary: "#37D4BC",
      secondary: "#F8F7F7",
      background: "#000000",
      text: "#FFFFFF",
      heroTint: "#000000",
      heroText: "#FFFFFF",
      headingFont: "playfair",
      scriptFont: "pinyon",
      bodyFont: "manrope",
      heroBanner: null,
    },
  },
  mock: {
    partner1: "Precious",
    partner2: "Daniel",
    weddingDate: "2027-10-10",
    ceremonyTime: "13:00",
    venue: "Fortress Event Venue",
    venueAddress: "Giwa Barracks, 2 Kingsway Rd, Ikoyi, Lagos, Nigeria",
    hashtag: "#P&D",
    tagline: "Join us on our day of blissful celebration",
    colourScheme: "Black or White & Gold",
    securityAccess: "Check Invite",
    attendancePolicy: "Invitees only",
    contacts: [
      { name: "Bride's contact", phone: "+234 800 000 0001" },
      { name: "Groom's contact", phone: "+234 800 000 0002" },
      { name: "Planner", phone: "+234 800 000 0003" },
    ],
    gifts: [{ label: "Opay MFB", value: "0123456789", note: "Precious & Daniel" }],
    gallery: {
      loveStory: [
        `${IS}/couple-3.jpg`,
        `${IS}/couple-1.jpg`,
        `${IS}/couple-2.jpg`,
        "/templates/teal-and-black/closing.jpg",
      ],
      lens: SAMPLE_LENS,
    },
    lists: {
      events: [
        {
          title: "Wedding party photoshoot",
          time: "09:30",
          endTime: "11:00",
          location: "Fortress Event Venue",
          note: "We'll be taking photos before the ceremony starts. Please arrive at the venue and be ready for photos by then!",
        },
        {
          title: "Ceremony & Reception",
          time: "13:00",
          endTime: "23:00",
          location: "Fortress Event Venue",
          note: "The ceremony happens during the beautiful golden hour, followed immediately by an indoor reception that goes later into the night.",
        },
      ],
      wishlist: SAMPLE_WISHLIST,
    },
  },
};
