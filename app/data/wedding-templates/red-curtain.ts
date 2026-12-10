import type { TemplateDefinition } from "@/app/types/wedding.types";
import { listSection, QUESTION_FIELDS, SAMPLE_LENS, SAMPLE_WISHLIST, WISHLIST_FIELDS } from "./lists";
import {
  colorControl,
  essentialsSection,
  fontControl,
  VENUE_ADDRESS_FIELD,
} from "./shared";

const IS = "/templates/itunu-stephen";
const ADDRESS = "The City Club, 28, Rafiu Williams Cres, Off Adelabu, Surulere, Lagos";

export const redCurtain: TemplateDefinition = {
  id: "tpl_red_curtain",
  slug: "red-curtain",
  name: "Red Curtain",
  description: "A curtain-raiser wedding website with gold names, wishlist and FAQs.",
  tier: "Premium",
  rating: 5,
  layout: "curtain",
  thumbnail: "/templates/red-curtain/thumb.jpg",
  desktopBanner: "/templates/red-curtain/thumb.jpg",
  mobileBanner: "/templates/red-curtain/thumb.jpg",
  features: [],
  exclusiveFeatures: [
    "Curtain reveal opening",
    "Countdown to the day",
    "Wishlist and cash gift",
    "Dress colours and FAQs",
    "13 picture gallery",
  ],
  sections: [
    essentialsSection([
      VENUE_ADDRESS_FIELD,
      { key: "city", label: "City", type: "text", required: false },
      { key: "tagline", label: "Curtain headline", type: "textarea", required: false },
    ]),
    { kind: "styling", id: "styling", label: "Styling", logo: false },
    {
      kind: "story",
      id: "story",
      label: "Your story",
      blocks: [
        { key: "meet", label: "How you met" },
        { key: "next", label: "What comes next" },
      ],
    },
    listSection("events", "The acts", "Event", 4, [
      { key: "label", label: "Small label", type: "text" },
      { key: "title", label: "Event name", type: "text", required: true },
      { key: "date", label: "Date", type: "date" },
      { key: "time", label: "Time", type: "time" },
      { key: "location", label: "Location", type: "text" },
    ]),
    { kind: "contacts", id: "contacts", label: "Contacts", count: 3, required: false },
    listSection("palette", "Color of the day", "Colour", 5, [
      { key: "name", label: "Colour name", type: "text", required: true },
      { key: "color", label: "Colour", type: "color", required: true },
    ]),
    listSection("dressNotes", "Dress notes", "Note", 4, [
      { key: "title", label: "Occasion", type: "text", required: true },
      { key: "text", label: "What to wear", type: "textarea" },
    ]),
    listSection("wishlist", "Wishlist", "Item", 12, WISHLIST_FIELDS),
    { kind: "gifts", id: "gifts", label: "Cash gift", count: 1 },
    listSection("questions", "Questions", "Question", 8, QUESTION_FIELDS),
    {
      kind: "gallery",
      id: "gallery",
      label: "Gallery",
      heroBanner: true,
      heroLabel: "Curtain image",
      loveStory: 3,
      loveStoryLabel: "Arch photos and story photo",
      lens: 13,
    },
  ],
  customizationSchema: {
    colors: [
      colorControl("primary", "Names color", ["#C88A21", "#B76E79", "#9BA3AF"]),
      colorControl("secondary", "Heading color", ["#FFFEE2", "#FFFFFF", "#F4D7DC"]),
    ],
    fonts: [
      fontControl("scriptFont", "Names font", ["meaCulpa", "greatVibes", "pinyon"]),
      fontControl("headingFont", "Heading font", ["manrope", "playfair", "cormorant"]),
      fontControl("bodyFont", "Body font", ["manrope", "inter", "dmSans"]),
    ],
    heroBanner: true,
    defaults: {
      primary: "#C88A21",
      secondary: "#FFFEE2",
      background: "#080808",
      text: "#FFFFFF",
      heroTint: "#080808",
      heroText: "#FFFFFF",
      headingFont: "manrope",
      scriptFont: "meaCulpa",
      bodyFont: "manrope",
      heroBanner: "/templates/red-curtain/curtain.jpg",
    },
  },
  mock: {
    partner1: "Daniella",
    partner2: "Micheal",
    weddingDate: "2027-09-13",
    ceremonyTime: "10:00",
    venue: "The City Club",
    venueAddress: "28, Rafiu Williams Cres, Off Adelabu, Surulere, Lagos",
    city: "Lagos, Nigeria",
    tagline: "Two Families,\nOne Story",
    story: {
      meet: "We met the way the best stories start: by accident, in a room full of people, both pretending not to notice each other. One conversation became a hundred, and somewhere between the long calls and the longer drives, friendship turned into something we couldn't ignore.",
      next: "Years later, with our families' blessing and a lot of laughter along the way, we're ready to begin the next chapter. We'd love for you to be in the room when the curtain rises.",
    },
    contacts: [
      { name: "Esther", phone: "+234 818 497 2312" },
      { name: "Johnson", phone: "+234 818 000 2312" },
      { name: "Mercy", phone: "+234 818 497 2000" },
    ],
    gifts: [{ label: "Opay MFB", value: "0123456789", note: "Daniella & Micheal" }],
    gallery: {
      loveStory: [`${IS}/couple-1.jpg`, `${IS}/couple-2.jpg`, `${IS}/couple-3.jpg`],
      lens: SAMPLE_LENS,
    },
    lists: {
      events: [
        { label: "Act One", title: "Traditional engagement", date: "2027-09-11", time: "11:00" },
        { label: "Act Two", title: "Church ceremony", date: "2027-09-13", time: "10:00" },
        { label: "Act Three", title: "Reception Turnup", date: "2027-09-13", time: "14:00", location: ADDRESS },
      ],
      palette: [
        { name: "Wine", color: "#6d030d" },
        { name: "Gold", color: "#9c7200" },
        { name: "Ivory", color: "#fffee2" },
      ],
      dressNotes: [
        { title: "Traditional engagement", text: "Aso-ebi in the family colours.\nContact Esther for fabric." },
        { title: "Church and reception", text: "Formal wear in any of our colours.\nComfortable shoes for dancing are encouraged." },
      ],
      wishlist: SAMPLE_WISHLIST,
      questions: [
        { question: "Can I bring a plus-one?", answer: "Your invitation lists the number of seats reserved for you. Please reply with that number." },
        { question: "Are children welcome?", answer: "We love your little ones, but the reception is for adults only." },
        { question: "Is there parking at the venue?", answer: "Yes, parking is available at the venue." },
        { question: "What time should I arrive?", answer: "Please arrive 30 minutes before each event begins." },
      ],
    },
  },
};
