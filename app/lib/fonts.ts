import {
  Arizonia,
  Birthstone,
  Cinzel,
  Cormorant_Garamond,
  Cormorant_Upright,
  DM_Sans,
  EB_Garamond,
  Great_Vibes,
  Inter,
  Lato,
  League_Spartan,
  Manrope,
  Mea_Culpa,
  Montez,
  Namdhinggo,
  Montserrat,
  Pinyon_Script,
  Playfair_Display,
  Source_Serif_4,
} from "next/font/google";
import type { FontKey } from "@/app/types/wedding.types";

// Each loader must be a top-level const. Nothing preloads: a font only downloads
// when a template actually uses it.
const montez = Montez({ weight: "400", subsets: ["latin"], variable: "--ff-montez", preload: false });
const greatVibes = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--ff-great-vibes", preload: false });
const pinyon = Pinyon_Script({ weight: "400", subsets: ["latin"], variable: "--ff-pinyon", preload: false });
const cinzel = Cinzel({ weight: ["400", "700"], subsets: ["latin"], variable: "--ff-cinzel", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--ff-playfair", preload: false });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--ff-source-serif", preload: false });
const cormorant = Cormorant_Garamond({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--ff-cormorant", preload: false });
const inter = Inter({ subsets: ["latin"], variable: "--ff-inter", preload: false });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--ff-dm-sans", preload: false });
const lato = Lato({ weight: ["300", "400", "700"], subsets: ["latin"], variable: "--ff-lato", preload: false });
const leagueSpartan = League_Spartan({ subsets: ["latin"], variable: "--ff-league-spartan", preload: false });
const meaCulpa = Mea_Culpa({ weight: "400", subsets: ["latin"], variable: "--ff-mea-culpa", preload: false });
const manrope = Manrope({ subsets: ["latin"], variable: "--ff-manrope", preload: false });
const ebGaramond = EB_Garamond({ subsets: ["latin"], variable: "--ff-eb-garamond", preload: false });
const montserrat = Montserrat({ subsets: ["latin"], variable: "--ff-montserrat", preload: false });
const arizonia = Arizonia({ weight: "400", subsets: ["latin"], variable: "--ff-arizonia", preload: false });
const namdhinggo = Namdhinggo({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--ff-namdhinggo", preload: false, adjustFontFallback: false });
const cormorantUpright = Cormorant_Upright({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--ff-cormorant-upright", preload: false });
const birthstone = Birthstone({ weight: "400", subsets: ["latin"], variable: "--ff-birthstone", preload: false });

/** Put on a wrapper so every option's CSS variable is defined inside it */
export const FONT_VARIABLE_CLASSES = [
  montez,
  greatVibes,
  pinyon,
  cinzel,
  playfair,
  sourceSerif,
  cormorant,
  inter,
  dmSans,
  lato,
  leagueSpartan,
  meaCulpa,
  manrope,
  ebGaramond,
  montserrat,
  arizonia,
  birthstone,
  namdhinggo,
  cormorantUpright,
]
  .map((font) => font.variable)
  .join(" ");

export const FONT_STACKS: Record<FontKey, string> = {
  montez: 'var(--ff-montez), "Brush Script MT", cursive',
  greatVibes: 'var(--ff-great-vibes), "Brush Script MT", cursive',
  pinyon: 'var(--ff-pinyon), "Brush Script MT", cursive',
  cinzel: "var(--ff-cinzel), Georgia, serif",
  playfair: "var(--ff-playfair), Georgia, serif",
  sourceSerif: "var(--ff-source-serif), Georgia, serif",
  cormorant: "var(--ff-cormorant), Georgia, serif",
  inter: "var(--ff-inter), system-ui, sans-serif",
  dmSans: "var(--ff-dm-sans), system-ui, sans-serif",
  lato: "var(--ff-lato), system-ui, sans-serif",
  leagueSpartan: "var(--ff-league-spartan), system-ui, sans-serif",
  meaCulpa: 'var(--ff-mea-culpa), "Brush Script MT", cursive',
  manrope: "var(--ff-manrope), system-ui, sans-serif",
  ebGaramond: "var(--ff-eb-garamond), Georgia, serif",
  montserrat: "var(--ff-montserrat), system-ui, sans-serif",
  arizonia: 'var(--ff-arizonia), "Brush Script MT", cursive',
  birthstone: 'var(--ff-birthstone), "Brush Script MT", cursive',
  namdhinggo: "var(--ff-namdhinggo), Georgia, serif",
  cormorantUpright: "var(--ff-cormorant-upright), Georgia, serif",
};

export const FONT_LABELS: Record<FontKey, string> = {
  montez: "Montez",
  greatVibes: "Great Vibes",
  pinyon: "Pinyon Script",
  cinzel: "Cinzel",
  playfair: "Playfair Display",
  sourceSerif: "Source Serif",
  cormorant: "Cormorant Garamond",
  inter: "Inter",
  dmSans: "DM Sans",
  lato: "Lato",
  leagueSpartan: "League Spartan",
  meaCulpa: "Mea Culpa",
  manrope: "Manrope",
  ebGaramond: "EB Garamond",
  montserrat: "Montserrat",
  arizonia: "Arizonia",
  birthstone: "Birthstone",
  namdhinggo: "Namdhinggo",
  cormorantUpright: "Cormorant Upright",
};
