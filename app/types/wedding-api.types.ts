/**
 * Template and wedding shapes as the backend sends and accepts them (/api/v1/templates, /api/v1/weddings).
 * The website's own design types live in wedding.types.ts; app/lib/customization.ts converts between them.
 */

/* ---------- Templates ---------- */

export type SchemaFieldType = "color" | "font" | "select" | "toggle" | "number";
export type CustomizationValue = string | number | boolean;

/** One style setting couples can change, e.g. { key: "colors.primary", type: "color", default: "#8B5E3C" } */
export interface SchemaField {
  key: string;
  label: string;
  type: SchemaFieldType;
  default: CustomizationValue;
  /** font and select: the allowed values (font ids such as "playfair") */
  options?: string[];
  /** number */
  min?: number;
  max?: number;
  /** Heading the editor groups it under, e.g. "Colors", "Typography" */
  group?: string;
}

/** Set on the template: every style field couples may change */
export interface TemplateCustomizationSchema {
  fields: SchemaField[];
}

export type TemplateStatus = "draft" | "active" | "retired";

/** GET /templates item (active templates only, in sortOrder) */
export interface ApiTemplateSummary {
  id: string;
  name: string;
  /** Links the record to the website design file with the same slug */
  slug: string;
  description: string;
  desktopBanner: string;
  mobileBanner: string;
  isPremium: boolean;
  version: number;
  sortOrder: number;
  isCustomizable: boolean;
}

/** GET /templates/:id, and `template` on a wedding */
export interface ApiTemplate {
  id: string;
  name: string;
  slug: string;
  description: string;
  desktopBanner: string;
  mobileBanner: string;
  isPremium: boolean;
  customizationSchema: TemplateCustomizationSchema | null;
  status: TemplateStatus;
  /** Goes up when a schema change could invalidate saved customizations */
  version: number;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

/* ---------- Weddings ---------- */

export type PublishStatus = "draft" | "published" | "unpublished";
export type EntitlementStatus = "active" | "expired";

export interface ContactInfo {
  name: string;
  phone: string;
}

/** The couple's style picks: only what they changed, keyed by schema field, e.g. { "colors.primary": "#2F4F4F" } */
export type WeddingCustomizations = Record<string, CustomizationValue>;

/** Template defaults and banners with the couple's picks applied (computed by the backend) */
export interface EffectiveTheme {
  desktopBanner: string;
  mobileBanner: string;
  values: WeddingCustomizations;
}

/** The couple's content, in the wedding's own columns */
export interface WeddingContentFields {
  coupleDisplayNames: string;
  groom: string | null;
  bride: string | null;
  /** Shown as the tagline too */
  hashtag: string | null;
  logo: string | null;
  /** The couple's own hero images; null → the template's banners */
  desktopBanner: string | null;
  mobileBanner: string | null;
  /** Sent as YYYY-MM-DD; returned as an ISO date-time */
  weddingDate: string | null;
  /** Sent as HH:mm; returned as an ISO date-time on 1970-01-01 */
  weddingTime: string | null;
  /** Venue and address */
  weddingLocation: string | null;
  story: string | null;
  aboutText: string | null;
  whereItBegan: string | null;
  theProposal: string | null;
  firstDate: string | null;
  contactInfo: ContactInfo[] | null;
  gallery: string[];
}

/** GET /me/weddings, /weddings/:id and the result of every wedding write */
export interface ApiWedding extends WeddingContentFields {
  id: string;
  /** Public URL segment: /wedding/<slug> */
  slug: string;
  publishStatus: PublishStatus;
  entitlementStatus: EntitlementStatus;
  previewToken: string | null;
  templateId: string;
  /** The template version the customizations were last checked against */
  templateVersion: number;
  template: ApiTemplate;
  customizations: WeddingCustomizations | null;
  effectiveTheme: EffectiveTheme;
  createdAt: string;
  updatedAt: string;
}

/** GET /weddings/public/:slug (no preview token) */
export type ApiPublicWedding = Omit<ApiWedding, "previewToken">;

/** What the editor sends. Empty values are left out rather than sent as null. */
export type WeddingContentInput = Partial<{
  [K in keyof WeddingContentFields]: Exclude<WeddingContentFields[K], null>;
}> & { slug?: string; customizations?: WeddingCustomizations | null };

/** POST /weddings */
export type CreateWeddingInput = WeddingContentInput & { templateId: string };

/** PATCH /weddings/:id */
export type UpdateWeddingInput = WeddingContentInput;

export interface SlugAvailability {
  slug: string;
  available: boolean;
}

/* ---------- Errors ---------- */

/** `error.code` values the template and wedding endpoints send */
export type WeddingErrorCode =
  | "ENTITLEMENT_REQUIRED"
  | "PREMIUM_REQUIRED"
  | "TEMPLATE_NOT_ACTIVE"
  | "SLUG_TAKEN"
  | "INVALID_CUSTOMIZATION_FIELD"
  | "INVALID_CUSTOMIZATION";
