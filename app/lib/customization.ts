/**
 * Converts between the backend's template/wedding style format and the website's designs.
 *
 * Backend (wedding-api.types.ts)                         Website (wedding.types.ts)
 *   schema field "colors.primary" (type color)              ColorControl "primary" + defaults.primary
 *   schema field "fonts.heading" (type font, options)       FontControl "headingFont" (options as FontKey ids)
 *   font values are FontKey ids: "playfair"                 (the same ids)
 *   wedding.customizations { "colors.primary": "#…" }       ThemeOverrides { primary: "#…" }
 *   wedding.desktopBanner / mobileBanner                    ThemeOverrides heroBanner / heroBannerMobile
 *
 * Font slots: headingFont ↔ fonts.heading, scriptFont ↔ fonts.script, bodyFont ↔ fonts.body.
 * Field values the backend doesn't send fall back to the schema default; the front end does that merge.
 */
import type {
  CustomizationSchema,
  FontKey,
  TemplateDefinition,
  ThemeColorKey,
  ThemeFontKey,
  ThemeOverrides,
  ThemeValues,
} from "@/app/types/wedding.types";
import type {
  ApiTemplate,
  ApiTemplateSummary,
  ApiWedding,
  SchemaField,
  TemplateCustomizationSchema,
  WeddingContentInput,
  WeddingCustomizations,
} from "@/app/types/wedding-api.types";
import { FONT_LABELS } from "./fonts";

/* ---------- Keys and fonts ---------- */

const FONT_SLOTS: Record<ThemeFontKey, string> = {
  headingFont: "heading",
  scriptFont: "script",
  bodyFont: "body",
};

const THEME_COLOR_KEYS: ThemeColorKey[] = ["primary", "secondary", "background", "text", "heroTint", "heroText"];

const isThemeColorKey = (key: string): key is ThemeColorKey => (THEME_COLOR_KEYS as string[]).includes(key);

export const colorFieldKey = (key: ThemeColorKey) => `colors.${key}`;
export const fontFieldKey = (key: ThemeFontKey) => `fonts.${FONT_SLOTS[key]}`;

/** Schema field key → the theme key it sets, or null for fields the website doesn't use */
function themeKeyFor(fieldKey: string): ThemeColorKey | ThemeFontKey | null {
  const [group, name] = fieldKey.split(".");
  if (group === "colors" && name && isThemeColorKey(name)) return name;
  if (group === "fonts") return (Object.keys(FONT_SLOTS) as ThemeFontKey[]).find((k) => FONT_SLOTS[k] === name) ?? null;
  return null;
}

/** "playfair" (or the name "Playfair Display") → "playfair". null for fonts the website can't render. */
export function fontKeyFromName(name: unknown): FontKey | null {
  if (typeof name !== "string" || !name) return null;
  const wanted = name.trim().toLowerCase();
  const keys = Object.keys(FONT_LABELS) as FontKey[];
  return keys.find((key) => key.toLowerCase() === wanted || FONT_LABELS[key].toLowerCase() === wanted) ?? null;
}

const isColor = (value: unknown): value is string =>
  typeof value === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value.trim());

const filled = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

const fieldsOf = (schema: TemplateCustomizationSchema | null | undefined): SchemaField[] =>
  Array.isArray(schema?.fields) ? schema.fields : [];

/* ---------- Template schema ---------- */

/**
 * The backend schema for a design: every colour and font the design lets couples change,
 * with its default and label. The admin attaches this automatically to a template with the
 * same slug, so the backend accepts exactly the keys this design understands.
 */
export function designApiSchema(design: TemplateDefinition): TemplateCustomizationSchema {
  const { colors, fonts, defaults } = design.customizationSchema;
  return {
    fields: [
      ...colors.map((c): SchemaField => ({ key: colorFieldKey(c.key), label: c.label, type: "color", default: defaults[c.key], group: "Colors" })),
      ...fonts.map((f): SchemaField => ({
        key: fontFieldKey(f.key),
        label: f.label,
        type: "font",
        options: [...f.options],
        default: defaults[f.key],
        group: "Typography",
      })),
    ],
  };
}

/**
 * The editor's controls for a backend template: the design's controls, limited to the fields
 * the backend schema declares (anything else would be rejected on save), with the admin's
 * labels, defaults and font options. Fields the design can't draw are ignored.
 * With no schema, couples can only change the banners.
 */
export function applyApiSchema(
  design: TemplateDefinition,
  schema: TemplateCustomizationSchema | null | undefined
): CustomizationSchema {
  const base = design.customizationSchema;
  const defaults: ThemeValues = { ...base.defaults };
  const byKey = new Map(fieldsOf(schema).map((f) => [f.key, f]));

  const colors = base.colors.flatMap((control) => {
    const field = byKey.get(colorFieldKey(control.key));
    if (!field || field.type !== "color") return [];
    if (isColor(field.default)) defaults[control.key] = field.default;
    const own = defaults[control.key];
    const swatches = [own, ...control.swatches.filter((s) => s.toLowerCase() !== own.toLowerCase())];
    return [{ ...control, label: field.label || control.label, swatches }];
  });

  const fonts = base.fonts.flatMap((control) => {
    const field = byKey.get(fontFieldKey(control.key));
    if (!field || field.type !== "font") return [];
    const options = (field.options ?? [])
      .map(fontKeyFromName)
      .filter((k, i, all): k is FontKey => !!k && all.indexOf(k) === i);
    if (!options.length) return [];
    const fallback = fontKeyFromName(field.default);
    if (fallback && options.includes(fallback)) defaults[control.key] = fallback;
    else if (!options.includes(defaults[control.key])) defaults[control.key] = options[0];
    return [{ ...control, label: field.label || control.label, options }];
  });

  return { ...base, colors, fonts, defaults };
}

/**
 * One backend template drawn with its website design. The result is a normal
 * TemplateDefinition, so the Library, preview, editor and layouts work unchanged:
 * id, name, description, tier and banners come from the backend; layout, sections,
 * sample content and rating come from the design. A list item has no schema, so the
 * design's own controls are kept until the full template is loaded.
 */
export function toTemplateDefinition(design: TemplateDefinition, api: ApiTemplate | ApiTemplateSummary): TemplateDefinition {
  const schema = "customizationSchema" in api ? applyApiSchema(design, api.customizationSchema) : design.customizationSchema;
  const desktopBanner = api.desktopBanner || design.desktopBanner;
  const mobileBanner = api.mobileBanner || design.mobileBanner;
  return {
    ...design,
    id: api.id,
    name: api.name,
    description: api.description,
    tier: api.isPremium ? "Premium" : "Free",
    thumbnail: desktopBanner || design.thumbnail,
    desktopBanner,
    mobileBanner,
    customizationSchema: {
      ...schema,
      defaults: { ...schema.defaults, heroBanner: desktopBanner || null, heroBannerMobile: mobileBanner || null },
    },
  };
}

/* ---------- Wedding style ---------- */

/** A saved wedding → the editor's overrides: its customizations plus its own banners */
export function weddingOverrides(wedding: Pick<ApiWedding, "customizations" | "desktopBanner" | "mobileBanner">): ThemeOverrides | null {
  const overrides: ThemeOverrides = {};
  for (const [fieldKey, value] of Object.entries(wedding.customizations ?? {})) {
    const key = themeKeyFor(fieldKey);
    if (!key) continue;
    if (key in FONT_SLOTS) {
      const font = fontKeyFromName(value);
      if (font) overrides[key as ThemeFontKey] = font;
    } else if (isColor(value)) {
      overrides[key as ThemeColorKey] = value;
    }
  }
  if (filled(wedding.desktopBanner)) overrides.heroBanner = wedding.desktopBanner;
  if (filled(wedding.mobileBanner)) overrides.heroBannerMobile = wedding.mobileBanner;
  return Object.keys(overrides).length ? overrides : null;
}

/**
 * The editor's overrides → the style part of the POST/PATCH body.
 *
 * customizations holds only what the couple changed from the schema defaults, and only fields
 * the schema declares (null when nothing changed, so a reset clears it). Banners are their own
 * wedding fields: sent when set, and as "" to clear one the couple had saved before.
 */
export function styleInput(
  schema: CustomizationSchema,
  overrides: ThemeOverrides | null | undefined,
  saved?: Pick<ApiWedding, "desktopBanner" | "mobileBanner"> | null
): Pick<WeddingContentInput, "customizations" | "desktopBanner" | "mobileBanner"> {
  const customizations: WeddingCustomizations = {};
  for (const control of schema.colors) {
    const value = overrides?.[control.key];
    if (isColor(value) && value.toLowerCase() !== schema.defaults[control.key].toLowerCase()) {
      customizations[colorFieldKey(control.key)] = value;
    }
  }
  for (const control of schema.fonts) {
    const value = overrides?.[control.key];
    if (value && control.options.includes(value) && value !== schema.defaults[control.key]) {
      customizations[fontFieldKey(control.key)] = value;
    }
  }

  const input: Pick<WeddingContentInput, "customizations" | "desktopBanner" | "mobileBanner"> = {
    customizations: Object.keys(customizations).length ? customizations : null,
  };
  const desktop = overrides?.heroBanner;
  const mobile = overrides?.heroBannerMobile;
  if (filled(desktop)) input.desktopBanner = desktop;
  else if (filled(saved?.desktopBanner)) input.desktopBanner = "";
  if (filled(mobile)) input.mobileBanner = mobile;
  else if (filled(saved?.mobileBanner)) input.mobileBanner = "";
  return input;
}
