import type { TemplateDefinition } from "@/app/types/wedding.types";
import { adebisiOlumuyiwa } from "./adebisi-olumuyiwa";
import { burgundyNavy } from "./burgundy-navy";
import { gardenStory } from "./garden-story";
import { goldBlack } from "./gold-black";
import { ivoryGreen } from "./ivory-green";
import { noir } from "./noir";
import { redCurtain } from "./red-curtain";
import { slateBlue } from "./slate-blue";
import { specialDay } from "./special-day";
import { tealBlack } from "./teal-black";
import { whiteCeremony } from "./white-ceremony";

/** The Library, in the order the dashboard shows it */
export const weddingTemplates: TemplateDefinition[] = [
  goldBlack,
  ivoryGreen,
  adebisiOlumuyiwa,
  burgundyNavy,
  redCurtain,
  tealBlack,
  gardenStory,
  slateBlue,
  whiteCeremony,
  specialDay,
  noir,
];

export const getTemplateById = (id: string) =>
  weddingTemplates.find((template) => template.id === id);

export const getTemplateBySlug = (slug: string) =>
  weddingTemplates.find((template) => template.slug === slug);

