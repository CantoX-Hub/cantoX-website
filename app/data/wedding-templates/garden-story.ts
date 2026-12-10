import type { TemplateDefinition } from "@/app/types/wedding.types";
import { listSection, QUESTION_FIELDS, SAMPLE_WISHLIST, WISHLIST_FIELDS } from "./lists";
import { colorControl, essentialsSection, fontControl, VENUE_ADDRESS_FIELD } from "./shared";

const G = "/templates/garden-story";

const person = (n: number, name: string, role: string) => ({
  name,
  role,
  photo: `${G}/party-${n}.jpg`,
});

export const gardenStory: TemplateDefinition = {
  id: "tpl_garden_story",
  slug: "garden-story",
  name: "Garden Story",
  description: "A calm, photo-led website for your story, schedule, wishlist and wedding party.",
  tier: "Free",
  rating: 4,
  layout: "garden",
  thumbnail: `${G}/thumb.jpg`,
  desktopBanner: `${G}/thumb.jpg`,
  mobileBanner: `${G}/thumb.jpg`,
  features: [
    "Your story with questions and answers",
    "Schedule and where to stay",
    "Wishlist and cash gift",
    "Wedding party",
    "Registry link",
  ],
  exclusiveFeatures: [],
  sections: [
    essentialsSection([
      VENUE_ADDRESS_FIELD,
      { key: "tagline", label: "Welcome line", type: "textarea", required: false },
      { key: "rsvpLink", label: "RSVP link", type: "url", required: false },
    ]),
    { kind: "styling", id: "styling", label: "Styling", logo: true },
    {
      kind: "story",
      id: "story",
      label: "Your story",
      blocks: [
        { key: "meet", label: "How you met" },
        { key: "after", label: "What happened next" },
      ],
    },
    listSection("questions", "Questions about you", "Question", 12, QUESTION_FIELDS),
    listSection("events", "Schedule", "Event", 6, [
      { key: "title", label: "Event name", type: "text", required: true },
      { key: "time", label: "Time", type: "time" },
      { key: "location", label: "Location", type: "text" },
      { key: "attire", label: "Attire", type: "text" },
      { key: "note", label: "Note", type: "textarea" },
    ]),
    {
      kind: "fields",
      id: "stay",
      label: "Where to stay",
      fields: [
        { key: "stayNote", label: "Advice for guests", type: "textarea", required: false },
        { key: "hotelsLink", label: "Hotels link", type: "url", required: false },
        { key: "rentalsLink", label: "Rentals link", type: "url", required: false },
      ],
    },
    listSection("wishlist", "Wishlist", "Item", 12, WISHLIST_FIELDS),
    { kind: "gifts", id: "gifts", label: "Cash gift", count: 1 },
    listSection("party", "Wedding party", "Person", 12, [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "role", label: "Role", type: "text" },
      { key: "photo", label: "Photo", type: "image" },
    ]),
    {
      kind: "fields",
      id: "registry",
      label: "Registry",
      fields: [
        { key: "registryNote", label: "Registry message", type: "textarea", required: false },
        { key: "registryLink", label: "Registry link", type: "url", required: false },
      ],
    },
    { kind: "contacts", id: "contacts", label: "R.S.V.P contacts", count: 2, required: false },
    {
      kind: "gallery",
      id: "gallery",
      label: "Gallery",
      heroBanner: false,
      loveStory: 1,
      loveStoryLabel: "Cover photo",
      lens: 4,
      lensLabel: "Photos between sections (story, schedule, stay, wishlist)",
    },
  ],
  customizationSchema: {
    colors: [
      colorControl("primary", "Text color", ["#FFE9A3", "#4D6A69", "#5B6DA3"]),
      colorControl("background", "Background", ["#273559", "#E6ECEC", "#E0E0E0"]),
    ],
    fonts: [
      fontControl("headingFont", "Heading font", ["arizonia", "ebGaramond", "birthstone", "cormorant"]),
      fontControl("bodyFont", "Body font", ["montserrat", "lato", "dmSans"]),
    ],
    heroBanner: false,
    defaults: {
      primary: "#FFE9A3",
      secondary: "#FFE9A3",
      background: "#273559",
      text: "#FFE9A3",
      heroTint: "#273559",
      heroText: "#FFE9A3",
      headingFont: "arizonia",
      scriptFont: "arizonia",
      bodyFont: "montserrat",
      heroBanner: null,
    },
  },
  mock: {
    partner1: "Micheal",
    partner2: "Celiana",
    weddingDate: "2027-06-19",
    ceremonyTime: "16:00",
    venue: "Seattle Japanese Garden",
    venueAddress: "Lake Washington Boulevard East, Seattle, WA",
    tagline: "We're so excited to celebrate our big day with you. Help us capture every moment with joy.",
    rsvpLink: "https://example.com/rsvp",
    story: {
      meet: "The first time I saw him, we were both sitting at the same gate for a flight to San Diego. I remember glancing over at him and thinking, Oh, wow, he's cute. When I got to my seat, I saw that the seat beside me was empty and thought, how awesome would it be if he ended up next to me?",
      after: "Well, he did. We started talking, and then he asked for my number and we went our separate ways. I was certain I would never hear from him again. A few months later, out of the blue, he sent me a message that said 'Happy New Year.' We hit it off like nothing ever changed.",
    },
    stayNote: "To make things easier, we've secured special discounts at a few hotels just for our guests. Local hotels can fill up quickly, especially on weekends. If you're planning to stay overnight, we recommend booking your room early to lock in the best rates while they're still available.",
    hotelsLink: "https://example.com/hotels",
    rentalsLink: "https://example.com/stays",
    registryNote: "Your presence is enough of a present to us! But for those of you who are stubborn, we've put together a wish-list to help you out.",
    registryLink: "https://example.com/registry",
    gallery: {
      loveStory: [`${G}/cover.jpg`],
      lens: [`${G}/moment-1.jpg`, `${G}/moment-2.jpg`, `${G}/moment-3.jpg`, `${G}/moment-4.jpg`],
    },
    gifts: [{ label: "Opay MFB", value: "0123456789", note: "Micheal & Celiana" }],
    lists: {
      wishlist: SAMPLE_WISHLIST,
      questions: [
        { question: "How did you two meet?", answer: "Read Our Story!" },
        { question: "Who made the first move? How did it happen?", answer: "He made the first move by texting me on New Year's Day. A few hours later, we already had dinner plans for that week." },
        { question: "Who takes out the trash?", answer: "Whoever's closest to the trash :)" },
        { question: "What's your most memorable date?", answer: "One of our first dates was biking and then kayaking through the sea caves in San Diego. Our guide joked that a few hours in a tandem kayak will test any relationship, and he was right!" },
        { question: "What's your favorite activity to do together?", answer: "We love paddleboarding and biking in the park!" },
        { question: "Where are you going for your honeymoon?", answer: "Anywhere with gorgeous beaches! Maybe the Maldives." },
        { question: "What\'s the best meal you\'ve shared together?", answer: "We splurged on a five-course dinner in Paris. It was absolutely magical." },
        { question: "What\'s the most memorable trip you\'ve taken together?", answer: "Last April, we saw the Northern Lights in Norway. It was unforgettable!" },
      ],
      events: [
        {
          title: "Directions",
          location: "Seattle Japanese Garden, Lake Washington Boulevard East, Seattle, WA",
          note: "Shuttle buses will depart from The Edgewater Hotel and head straight to the wedding. Don't be late!",
        },
        {
          title: "Ceremony and Reception",
          time: "16:00",
          location: "Seattle Japanese Garden, Lake Washington Boulevard East, Seattle, WA",
          attire: "Cocktail Attire",
          note: "We're getting married! We'd love to share a few words with everyone. Dinner, drinks, and dancing to follow!",
        },
      ],
      party: [
        person(1, "Kate Beacon", "Maid of Honor"),
        person(2, "John Cold", "Best Man"),
        person(3, "Elizabeth Price", "Bridesmaid"),
        person(4, "David Long", "Groomsman"),
        person(5, "Forbe Snow", "Groomsman"),
        person(6, "Edward Peter", "Groomsman"),
        person(7, "Nelson Cut", "Officiant"),
        person(8, "Laid Ken", "Ring Bearer"),
      ],
    },
  },
};
