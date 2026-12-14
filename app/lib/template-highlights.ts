import type { TemplateDefinition } from "@/app/types/wedding.types";

/** Short "at a glance" facts for the preview panel, read off the template's own sections */
export function templateHighlights(template: Pick<TemplateDefinition, "layout" | "sections">): string[] {
  const out: string[] = [];

  if (template.layout === "website") out.push("Full wedding website");
  else if (template.layout === "invite") out.push("One-page invitation");

  for (const section of template.sections) {
    switch (section.kind) {
      case "styling":
        out.push(section.logo ? "Custom colours, fonts & logo" : "Custom colours & fonts");
        break;
      case "story":
        out.push("Your love story");
        break;
      case "contacts":
        out.push(`${section.count} R.S.V.P contact${section.count === 1 ? "" : "s"}`);
        break;
      case "gifts":
        out.push("Gift & cash details");
        break;
      case "gallery": {
        if (section.heroBanner) out.push("Hero banner photo");
        const pictures = section.loveStory + section.lens;
        if (pictures > 0) out.push(`${pictures} photo slot${pictures === 1 ? "" : "s"}`);
        break;
      }
    }
  }

  return out;
}
