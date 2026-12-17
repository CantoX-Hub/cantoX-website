"use client";

import { resolveContent, resolveTheme } from "@/app/lib/wedding-utils";
import type {
  TemplateDefinition,
  ThemeOverrides,
  WeddingContent,
} from "@/app/types/wedding.types";
import CeremonyLayout from "./CeremonyLayout";
import CurtainLayout from "./CurtainLayout";
import GardenLayout from "./GardenLayout";
import InviteLayout from "./InviteLayout";
import MarqueeLayout from "./MarqueeLayout";
import ModernLayout from "./ModernLayout";
import NoirLayout from "./NoirLayout";
import SlateLayout from "./SlateLayout";
import { ThemeScope } from "./ThemeScope";
import WebsiteLayout from "./WebsiteLayout";

const LAYOUTS = {
  invite: InviteLayout,
  website: WebsiteLayout,
  curtain: CurtainLayout,
  modern: ModernLayout,
  garden: GardenLayout,
  ceremony: CeremonyLayout,
  marquee: MarqueeLayout,
  noir: NoirLayout,
  slate: SlateLayout,
};

/** Studio preview, gallery preview and public site all render through this */
export default function TemplateRenderer({
  template,
  content,
  overrides,
  placeholders,
}: {
  template: TemplateDefinition;
  content: Partial<WeddingContent> | null;
  overrides: ThemeOverrides | null;
  /** true: empty fields show mock data. false: public site, real values only */
  placeholders: boolean;
}) {
  const theme = resolveTheme(template, overrides);
  const resolved = resolveContent(template, content, placeholders);
  const Layout = template.layout ? LAYOUTS[template.layout] : null;

  return (
    <ThemeScope theme={theme}>
      {Layout ? (
        <Layout template={template} content={resolved} theme={theme} />
      ) : (
        <main className="flex min-h-[100svh] items-center justify-center px-6 text-center">
          <p className="text-[14px] opacity-60">A preview of this template isn&apos;t available yet.</p>
        </main>
      )}
    </ThemeScope>
  );
}
