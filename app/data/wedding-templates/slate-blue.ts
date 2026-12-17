import type { TemplateDefinition } from "@/app/types/wedding.types";
import { ABOUT_FIELD, colorControl, essentialsSection, fontControl } from "./shared";

/** The design uses the same couple and garden as Garden Story */
const G = "/templates/garden-story";
const VENUE = "Seattle Japanese Garden, Lake Washington Boulevard East, Seattle, WA, USA";

export const slateBlue: TemplateDefinition = {
  id: "tpl_slate_blue",
  slug: "slate-blue",
  name: "Misty Blue",
  description: "A soft grey and blue website with a photo slideshow, your story and your schedule.",
  tier: "Free",
  rating: 4,
  layout: "slate",
  thumbnail: "/templates/slate-blue/thumb.jpg",
  desktopBanner: "/templates/slate-blue/thumb.jpg",
  mobileBanner: "/templates/slate-blue/thumb.jpg",
  features: ["Photo slideshow", "Your story", "Schedule with directions", "R.S.V.P contacts"],
  exclusiveFeatures: [],
  sections: [
    essentialsSection([ABOUT_FIELD]),
    { kind: "styling", id: "styling", label: "Styling", logo: true },
    {
      kind: "story",
      id: "story",
      label: "Your story",
      // The keys are the wedding's own saved fields; the labels follow this design
      blocks: [
        { key: "whereItBegan", label: "How you met" },
        { key: "firstDate", label: "What happened next" },
      ],
    },
    { kind: "contacts", id: "contacts", label: "R.S.V.P contacts", count: 2, required: false },
    {
      kind: "gallery",
      id: "gallery",
      label: "Gallery",
      heroBanner: false,
      loveStory: 3,
      loveStoryLabel: "Slideshow at the top",
      lens: 4,
      lensLabel: "Photos between sections",
    },
  ],
  customizationSchema: {
    colors: [
      colorControl("primary", "Text color", ["#5B6DA3", "#4D6A69", "#7A3E48"]),
      colorControl("background", "Background", ["#E0E0E0", "#E6ECEC", "#F4E7E9"]),
    ],
    fonts: [
      fontControl("headingFont", "Heading font", ["ebGaramond", "cormorant", "playfair"]),
      fontControl("bodyFont", "Body font", ["montserrat", "lato", "dmSans"]),
    ],
    heroBanner: false,
    defaults: {
      primary: "#5B6DA3",
      secondary: "#5B6DA3",
      background: "#E0E0E0",
      text: "#5B6DA3",
      heroTint: "#E0E0E0",
      heroText: "#5B6DA3",
      headingFont: "ebGaramond",
      scriptFont: "ebGaramond",
      bodyFont: "montserrat",
      heroBanner: null,
    },
  },
  mock: {
    partner1: "Micheal",
    partner2: "Celiana",
    weddingDate: "2027-06-19",
    ceremonyTime: "16:00",
    venue: VENUE,
    aboutText: "We’re so excited to celebrate our big day with you. Help us capture every moment with joy.",
    story: {
      whereItBegan:
        "The first time I saw him, we were both sitting at the same gate for a flight to San Diego. I remember glancing over at him and thinking, Oh, wow, he's cute. When I got to my seat, I saw that the seat beside me was empty and thought, how awesome would it be if he ended up next to me?",
      firstDate:
        "Well, he did. We started talking, and then he asked for my number and we went our separate ways. I was certain I would never hear from him again. I thought about him often, but eventually he faded into the 'missed connections' category. A few months later, out of the blue, he sent me a message that said 'Happy New Year.' We hit it off like nothing ever changed.",
    },
    contacts: [
      { name: "Micheal", phone: "+234 800 000 0001" },
      { name: "Celiana", phone: "+234 800 000 0002" },
    ],
    gallery: {
      loveStory: [`${G}/cover.jpg`, `${G}/moment-1.jpg`, `${G}/moment-3.jpg`],
      lens: [`${G}/moment-3.jpg`, `${G}/moment-1.jpg`, `${G}/moment-2.jpg`, `${G}/moment-4.jpg`],
    },
  },
  browseOnly: {
    lists: {
      events: [
        {
          title: "Directions",
          location: VENUE,
          note: "Shuttle buses will depart from The Edgewater Hotel and head straight to the wedding. Don’t be late!",
        },
        {
          title: "Ceremony and Reception",
          location: VENUE,
          attire: "Cocktail Attire",
          note: "We’re getting married! We’d love to share a few words with everyone. Dinner, drinks, and dancing to follow!",
        },
      ],
    },
    stayNote:
      "To make things easier, we’ve secured special discounts at a few hotels just for our guests. Local hotels can fill up quickly, especially on weekends. If you’re planning to stay overnight, we recommend booking your room early to lock in the best rates while they’re still available.",
    hotelsLink: "https://example.com/hotels",
    rentalsLink: "https://example.com/stays",
  },
};
