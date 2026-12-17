"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, Monitor, Smartphone } from "lucide-react";
import { useConfirm } from "@/app/component/common/ConfirmProvider";
import TemplateToast from "@/app/component/templates/TemplateToast";
import EditorSections from "@/app/component/dashboard/templates/studio/EditorSections";
import GoLiveModal from "@/app/component/dashboard/templates/studio/GoLiveModal";
import StudioPreview, { type PreviewMode } from "@/app/component/dashboard/templates/studio/StudioPreview";
import { useDashboard } from "@/app/component/dashboard/DashboardContext";
import { getTemplateBySlug } from "@/app/data/wedding-templates";
import { COUPLE_WEDDING_LIMIT, studioHref } from "@/app/lib/studio-href";
import { styleInput, toTemplateDefinition, weddingOverrides } from "@/app/lib/customization";
import { useMediaQuery } from "@/app/lib/use-media-query";
import { contentToWeddingInput, weddingToContent } from "@/app/lib/wedding-mapping";
import {
  coupleNames,
  emptyCore,
  resolveTheme,
  sectionForError,
  slugify,
  timeAgo,
  validateWedding,
} from "@/app/lib/wedding-utils";
import { LOCK_COPY, lockFromError, lockFromWedding, UPGRADE_HREF, type WeddingLock } from "@/app/lib/wedding-access";
import ChangeTemplateDialog from "@/app/component/dashboard/templates/ChangeTemplateDialog";
import PreviewLinkCard from "@/app/component/dashboard/templates/studio/PreviewLinkCard";
import WebAddressField, { finishSlug, type SlugStatus } from "@/app/component/dashboard/templates/studio/WebAddressField";
import {
  useCreateWeddingMutation,
  useGetMyWeddingsQuery,
  useGetWeddingTemplateQuery,
  usePublishWeddingMutation,
  useUnpublishWeddingMutation,
  useUpdateWeddingMutation,
} from "@/app/services/api";
import { getErrorCode, getErrorMessage, hasStatus } from "@/app/services/baseQuery";
import type { ApiWedding } from "@/app/types/wedding-api.types";
import type {
  TemplateDefinition,
  ThemeOverrides,
  ValidationErrors,
  WeddingContent,
} from "@/app/types/wedding.types";

/**
 * /dashboard/templates/<backend template id>/edit?wedding=<wedding id>
 * With ?wedding the studio edits that wedding; without it, a new wedding is created on the first save.
 */
export default function StudioPage({
  params,
  searchParams,
}: {
  params: { templateId: string };
  searchParams: { wedding?: string };
}) {
  const { role } = useDashboard();
  const templateQuery = useGetWeddingTemplateQuery(params.templateId);
  const weddingsQuery = useGetMyWeddingsQuery();
  const weddingId = typeof searchParams.wedding === "string" ? searchParams.wedding : undefined;

  const wedding = useMemo(() => {
    const all = weddingsQuery.data ?? [];
    if (weddingId) return all.find((w) => w.id === weddingId) ?? null;
    // Old links without ?wedding: a couple keeps editing their site on this template
    if (role === "couple") {
      return (
        all
          .filter((w) => w.templateId === params.templateId)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] ?? null
      );
    }
    return null;
  }, [weddingsQuery.data, weddingId, role, params.templateId]);

  // The wedding is on another template: once the list is
  const router = useRouter();
  const movedTo = wedding && !weddingsQuery.isFetching && wedding.templateId !== params.templateId ? wedding : null;
  useEffect(() => {
    if (movedTo) router.replace(studioHref(movedTo.templateId, movedTo.id));
  }, [movedTo, router]);

  // A ?wedding that isn't one of the user's sites (archived, or someone else's). Wait for a
  // refetch to finish: right after the first save the list doesn't have the new wedding yet.
  const weddingMissing = !!weddingId && !!weddingsQuery.data && !weddingsQuery.isFetching && !wedding;

  // A retired template drops out of /templates, but sites already on it keep working:
  // fall back to the copy of the template that comes with the couple's wedding
  const fallback = templateQuery.isError ? wedding?.template ?? null : null;
  const apiTemplate = templateQuery.data ?? fallback;

  const template = useMemo(() => {
    const design = apiTemplate ? getTemplateBySlug(apiTemplate.slug) : undefined;
    return apiTemplate && design ? toTemplateDefinition(design, apiTemplate) : null;
  }, [apiTemplate]);

  const error =
    weddingsQuery.error ?? (templateQuery.isError && weddingsQuery.data && !fallback ? templateQuery.error : undefined);
  if (error || (apiTemplate && !template) || weddingMissing) {
    const missing = weddingMissing || hasStatus(error, 404) || (apiTemplate && !template);
    return (
      <FullScreen>
        <p className="text-[15px] font-medium text-[#11151D]">
          {weddingMissing
            ? "This wedding website isn't available."
            : missing
              ? "This template isn't available."
              : getErrorMessage(error, "We couldn't open the editor.")}
        </p>
        <div className="mt-4 flex gap-3">
          {!missing && (
            <button
              type="button"
              onClick={() => {
                templateQuery.refetch();
                weddingsQuery.refetch();
              }}
              className="rounded-[4px] bg-[#F1F5F9] px-4 py-2 text-[13px] font-semibold text-[#11151D] hover:bg-[#E7EBEF]"
            >
              Try again
            </button>
          )}
          <Link
            href="/dashboard/templates"
            className="rounded-[4px] bg-[#C9933A] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#B78628]"
          >
            Back to templates
          </Link>
        </div>
      </FullScreen>
    );
  }

  // Right after a template change the list can still hold the wedding on its old template:
  // wait for the refetch rather than open it with the old design's styling
  const staleWedding = !!wedding && wedding.templateId !== template?.id;

  if (!template || !weddingsQuery.data || staleWedding) {
    return (
      <FullScreen busy>
        <p>Opening editor…</p>
      </FullScreen>
    );
  }

  return <Studio key={template.id} template={template} wedding={wedding} />;
}

function FullScreen({ children, busy = false }: { children: React.ReactNode; busy?: boolean }) {
  return (
    <div
      className="fixed inset-y-0 right-0 left-0 z-40 flex flex-col items-center justify-center bg-white px-6 text-center text-[14px] text-[#6B7280] lg:left-[var(--sidebar)]"
      aria-busy={busy}
    >
      {children}
    </div>
  );
}

/** What each backend error means for the couple */
function saveErrorMessage(error: unknown, publishing = false): string {
  const lock = lockFromError(error);
  if (lock) return LOCK_COPY[lock].error;
  switch (getErrorCode(error)) {
    case "WEDDING_PUBLISH_INCOMPLETE":
      return "Add your names, web address, wedding date and location before going live.";
    case "WEDDING_LIMIT_REACHED":
      return `Couples can have up to ${COUPLE_WEDDING_LIMIT} wedding websites. Open one from My templates to keep editing it.`;
    case "WEDDING_PUBLISH_LIMIT_REACHED":
      return "You can only have one live site at a time. Unpublish your other site first, then try again.";
    case "ENTITLEMENT_REQUIRED":
    case "PREMIUM_REQUIRED":
      return "This is a Premium template. Your draft is saved; upgrade to Premium to publish it.";
    case "TEMPLATE_NOT_ACTIVE":
      return "This template is no longer available. Choose another one from the Library.";
    case "SLUG_TAKEN":
      return "That web address is already taken. Try a different one.";
    case "INVALID_CUSTOMIZATION_FIELD":
    case "INVALID_CUSTOMIZATION":
      return "Some of your colours or fonts aren't available on this template. Reset the styling and try again.";
  }
  if (publishing && hasStatus(error, 403)) return "This is a Premium template. Your draft is saved; upgrade to Premium to publish it.";
  return getErrorMessage(error, publishing ? "We couldn't publish your site. Please try again." : "We couldn't save your changes. Please try again.");
}

function Studio({ template, wedding: loaded }: { template: TemplateDefinition; wedding: ApiWedding | null }) {
  const router = useRouter();
  // The saved wedding. Updated straight from each save, so a second save never creates another one.
  const [wedding, setWedding] = useState<ApiWedding | null>(loaded);
  useEffect(() => {
    if (loaded) setWedding(loaded);
  }, [loaded]);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [createWedding] = useCreateWeddingMutation();
  const confirm = useConfirm();
  const [updateWedding] = useUpdateWeddingMutation();
  const [publishWedding] = usePublishWeddingMutation();
  const [unpublishWedding, { isLoading: unpublishing }] = useUnpublishWeddingMutation();

  // Working copy, from the saved wedding or blank. The wedding is only created on the first save.
  const [content, setContent] = useState<WeddingContent>(() =>
    wedding ? weddingToContent(wedding, getTemplateBySlug(template.slug) ?? template) : { ...emptyCore() }
  );
  const [overrides, setOverrides] = useState<ThemeOverrides | null>(() => (wedding ? weddingOverrides(wedding) : null));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState<"draft" | "live" | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [openSections, setOpenSections] = useState<string[]>(["essentials"]);
  const [mode, setMode] = useState<PreviewMode>("web");
  const [pane, setPane] = useState<"editor" | "preview">("editor");
  const [liveUrl, setLiveUrl] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [toast, setToast] = useState("");
  const [toastTone, setToastTone] = useState<"ok" | "error">("ok");
  const [changingTemplate, setChangingTemplate] = useState(false);

  // Web address (/wedding/<slug>). Until the user types one, a new site suggests it from the names.
  const [slugInput, setSlugInput] = useState(() => wedding?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(() => !!wedding?.slug);
  const [slugStatus, setSlugStatus] = useState<SlugStatus>("idle");
  const [slugError, setSlugError] = useState<string | undefined>();
  const slugValue = slugTouched ? slugInput : slugify(coupleNames(content));
  const changeSlug = (next: string) => {
    setSlugInput(next);
    setSlugTouched(true);
    setSlugError(undefined);
    setDirty(true);
  };
  const showSlugError = (message: string) => {
    setSlugError(message);
    setPane("editor");
    document.getElementById("web-address")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const showToast = (text: string, tone: "ok" | "error" = "ok") => {
    setToast(text);
    setToastTone(tone);
  };

  // Read-only when the plan has expired, or once a write shows the user is a viewer
  const [refusedLock, setRefusedLock] = useState<WeddingLock | null>(null);
  const lock: WeddingLock | null = refusedLock ?? lockFromWedding(wedding);
  // Locked forms can't be clicked open, so show every section for reading
  useEffect(() => {
    if (lock) setOpenSections(template.sections.map((s) => s.id));
  }, [lock, template.sections]);
  /** Shows the lock if the error is one; true when it was */
  const handleLockError = (e: unknown) => {
    const found = lockFromError(e);
    if (found) setRefusedLock(found);
    return !!found;
  };

  // Keep "Edited 3min ago" fresh
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  // Warn before closing the tab with unsaved edits
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const activeMode: PreviewMode = isDesktop ? mode : "mobile";
  const isLive = wedding?.publishStatus === "published";

  // The preview page draws the design with its own defaults, so it gets the full theme:
  // the admin's defaults and banners plus the couple's picks
  const previewTheme = useMemo(() => resolveTheme(template, overrides), [template, overrides]);

  const label = useMemo(() => {
    if (saving) return "Saving…";
    if (dirty) return "Unsaved changes";
    return wedding ? `Edited ${timeAgo(wedding.updatedAt, now)}` : "Not saved yet";
  }, [saving, dirty, wedding, now]);

  const updateContent = (patch: Partial<WeddingContent>) => {
    const next = { ...content, ...patch };
    setContent(next);
    setDirty(true);
    // Once the user has seen errors, keep them in step with what they type
    if (Object.keys(errors).length) setErrors(validateWedding(template, next));
  };

  const updateOverrides = (patch: ThemeOverrides) => {
    const next: ThemeOverrides = { ...overrides, ...patch };
    for (const key of Object.keys(next) as (keyof ThemeOverrides)[]) {
      if (next[key] === null || next[key] === undefined) delete next[key];
    }
    setOverrides(Object.keys(next).length ? next : null);
    setDirty(true);
  };

  const toggleSection = (id: string) =>
    setOpenSections((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));

  const save = async (goLive: boolean) => {
    if (saving) return;
    if (lock) {
      showToast(LOCK_COPY[lock].error, "error");
      return;
    }
    if (goLive && !template.layout) {
      showToast("Publishing isn't available for this template yet", "error");
      return;
    }
    if (goLive) {
      const found = validateWedding(template, content);
      setErrors(found);
      const first = Object.keys(found)[0];
      if (first) {
        const sectionId = sectionForError(template, first);
        if (sectionId) {
          setOpenSections((prev) => (prev.includes(sectionId) ? prev : [...prev, sectionId]));
          setPane("editor");
          // Wait for the section to open before scrolling to it
          setTimeout(
            () =>
              document
                .getElementById(`section-${sectionId}`)
                ?.scrollIntoView({ behavior: "smooth", block: "start" }),
            50
          );
        }
        showToast("Fill in the highlighted fields to go live", "error");
        return;
      }
    }

    // Web address: needed to go live; on a draft it's only sent once it's valid
    const slug = finishSlug(slugValue);
    if (goLive && !slug) {
      showSlugError("Choose a web address for your site");
      showToast("Choose a web address to go live", "error");
      return;
    }
    if (slug && (slugStatus === "invalid" || slugStatus === "taken")) {
      showSlugError(
        slugStatus === "taken"
          ? "That web address is already taken. Try another one."
          : "Use 3–60 lowercase letters, numbers or hyphens."
      );
      showToast("Fix the web address before saving", "error");
      return;
    }
    const slugPatch = slug && slug !== wedding?.slug ? { slug } : {};

    setSaving(goLive ? "live" : "draft");
    let step: "save" | "publish" = "save";
    try {
      // 1. Content, banners and style in one request. The first save creates the draft,
      const style = styleInput(template.customizationSchema, overrides, wedding);
      let saved = wedding
        ? await updateWedding({
            id: wedding.id,
            input: { ...contentToWeddingInput(content, template), ...slugPatch, ...style },
          }).unwrap()
        : await createWedding({
            templateId: template.id,
            ...contentToWeddingInput(content, template, { forCreate: true }),
            ...slugPatch,
            ...style,
            ...(style.customizations ? {} : { customizations: undefined }),
          }).unwrap();
      // A new wedding now has an id: put it in the address so a refresh reopens this one
      // instead of starting another
      if (!wedding) router.replace(studioHref(template.id, saved.id), { scroll: false });
      setWedding(saved);
      setDirty(false);
      // Keep the field in step with what the backend stored (it may pick one if none was sent)
      if (saved.slug) {
        setSlugInput(saved.slug);
        setSlugTouched(true);
      }

      // 2. Publish (Premium templates need an entitlement here, not for drafts)
      if (goLive && saved.publishStatus !== "published") {
        step = "publish";
        saved = await publishWedding(saved.id).unwrap();
        setWedding(saved);
      }

      if (goLive) setLiveUrl(`${window.location.origin}/wedding/${saved.slug}`);
      // The backend can't clear a logo yet, so put a removed one back rather than pretend it's gone
      const keptLogo = !content.logo?.trim() && saved.logo;
      if (keptLogo) {
        setContent((c) => (c.logo ? c : { ...c, logo: keptLogo }));
        showToast("Your other changes are saved, but we can't remove your logo yet. You can upload a new one to replace it.", "error");
      } else if (!goLive) showToast("Draft saved");
    } catch (e) {
      handleLockError(e);
      if (getErrorCode(e) === "SLUG_TAKEN") showSlugError("That web address is already taken. Try another one.");
      showToast(saveErrorMessage(e, step === "publish"), "error");
    } finally {
      setSaving(null);
    }
  };

  // Takes the site offline; the content stays saved as a draft
  const unpublish = async () => {
    if (!wedding || unpublishing || saving) return;
    const ok = await confirm({
      title: "Unpublish site",
      message: "Guests won't be able to open your site until you go live again.",
      confirmLabel: "Unpublish",
    });
    if (!ok) return;
    try {
      setWedding(await unpublishWedding(wedding.id).unwrap());
      showToast("Your site is offline and saved as a draft");
    } catch (e) {
      const found = lockFromError(e);
      if (found) setRefusedLock(found);
      showToast(
        found ? LOCK_COPY[found].error : getErrorMessage(e, "We couldn't unpublish your site. Please try again."),
        "error"
      );
    }
  };

  const leave = async () => {
    if (dirty) {
      const ok = await confirm({
        title: "Unsaved changes",
        message: "You have unsaved changes. Leave without saving?",
        confirmLabel: "Leave",
        cancelLabel: "Keep editing",
      });
      if (!ok) return;
    }
    router.push("/dashboard/templates");
  };

  const actions = (
    <div className="flex items-center gap-2 sm:gap-3">
      {label && <span className="hidden text-[13px] text-[#4B5563] md:block">{label}</span>}
      {isLive && wedding && (
        <Link
          href={`/wedding/${wedding.slug}`}
          target="_blank"
          aria-label="View live site"
          className="flex h-10 w-10 items-center justify-center rounded-[4px] text-[#11151D] hover:bg-[#F1F5F9]"
        >
          <ExternalLink className="h-4 w-4" />
        </Link>
      )}
      {isLive && lock !== "viewer" && (
        <button
          type="button"
          onClick={unpublish}
          disabled={!!saving || unpublishing}
          className="h-10 rounded-[4px] border border-[#E2E6EB] px-3 text-[13px] font-semibold text-[#B42318] hover:bg-[#FEF3F2] disabled:cursor-wait disabled:opacity-60 sm:px-4 sm:text-[14px]"
        >
          {unpublishing ? "Unpublishing…" : "Unpublish"}
        </button>
      )}
      {lock === "expired" ? (
        <Link
          href={UPGRADE_HREF}
          className="flex h-10 items-center rounded-[4px] bg-[#C9933A] px-3 text-[13px] font-semibold text-white hover:bg-[#B78628] sm:px-4 sm:text-[14px]"
        >
          Renew plan
        </Link>
      ) : lock === "viewer" ? (
        <span className="rounded-[4px] bg-[#F1F5F9] px-3 py-2 text-[13px] font-semibold text-[#4B5563]">View only</span>
      ) : (
        <>
          <button
            type="button"
            onClick={() => save(false)}
            disabled={!!saving || unpublishing}
            className="h-10 rounded-[4px] bg-[#F1F5F9] px-3 text-[13px] font-semibold text-[#11151D] hover:bg-[#E7EBEF] disabled:cursor-wait disabled:opacity-60 sm:px-4 sm:text-[14px]"
          >
            {saving === "draft" ? "Saving…" : "Save as draft"}
          </button>
          <button
            type="button"
            onClick={() => save(true)}
            disabled={!!saving || unpublishing}
            className="h-10 rounded-[4px] bg-[#C9933A] px-3 text-[13px] font-semibold text-white hover:bg-[#B78628] disabled:cursor-wait disabled:opacity-60 sm:px-4 sm:text-[14px]"
          >
            {saving === "live" ? "Publishing…" : isLive ? "Update site" : "Go live"}
          </button>
        </>
      )}
    </div>
  );

  return (
    <div className="fixed inset-y-0 right-0 left-0 z-40 flex flex-col bg-white lg:left-[var(--sidebar)]">
      {/* Below lg the editor and preview are tabs, with the actions always in reach */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#E6E9EF] px-3 py-2 lg:hidden">
        <div role="tablist" aria-label="Studio view" className="flex rounded-full bg-[#EEF2F8] p-0.5">
          {(["editor", "preview"] as const).map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={pane === id}
              onClick={() => setPane(id)}
              className={`rounded-full px-3 py-1.5 text-[13px] font-medium capitalize ${
                pane === id ? "bg-white text-[#11151D] shadow-sm" : "text-[#6B7280]"
              }`}
            >
              {id}
            </button>
          ))}
        </div>
        {actions}
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Editor */}
        <aside
          className={`min-h-0 w-full shrink-0 flex-col overflow-y-auto border-r border-[#E6E9EF] bg-white lg:flex lg:w-[320px] ${
            pane === "editor" ? "flex" : "hidden"
          }`}
        >
          <div className="sticky top-0 z-10 flex h-[68px] shrink-0 items-center gap-3 border-b border-[#1A1F2B]/80 bg-white px-4">
            <button
              type="button"
              onClick={leave}
              aria-label="Back to templates"
              className="text-[#11151D] hover:opacity-60"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h1 className="text-[14px] font-semibold text-[#11151D]">Editor</h1>
            {wedding && !lock && (
              <button
                type="button"
                onClick={() => {
                  if (dirty) {
                    showToast("Save your changes before changing the template", "error");
                    return;
                  }
                  setChangingTemplate(true);
                }}
                disabled={!!saving}
                className="ml-auto rounded-[4px] px-2 py-1 text-[12px] font-semibold text-[#C99532] hover:bg-[#FBF5EA] disabled:opacity-50"
              >
                Change template
              </button>
            )}
          </div>
          {lock && (
            <div role="status" className="border-b border-[#F3D9A4] bg-[#FFF8EB] px-4 py-3">
              <p className="text-[13px] font-semibold text-[#7A5512]">{LOCK_COPY[lock].title}</p>
              <p className="mt-1 text-[12px] leading-5 text-[#7A5512]">{LOCK_COPY[lock].text}</p>
              {lock === "expired" && (
                <Link
                  href={UPGRADE_HREF}
                  className="mt-2 inline-block text-[12px] font-semibold text-[#C99532] underline-offset-2 hover:underline"
                >
                  Renew your plan
                </Link>
              )}
            </div>
          )}
          <div id="web-address" className="scroll-mt-[80px] border-b border-[#E6E9EF] px-4 py-4">
            {/* A disabled fieldset turns every input and button inside it off */}
            <fieldset disabled={!!lock} className="min-w-0 disabled:opacity-70">
              <WebAddressField
                value={slugValue}
                saved={wedding?.slug}
                live={isLive}
                error={slugError}
                onChange={changeSlug}
                onStatus={setSlugStatus}
              />
            </fieldset>
            {/* Live sites have their public link; the private link is for drafts */}
            {!isLive && (
              <PreviewLinkCard
                wedding={wedding}
                dirty={dirty}
                readOnly={!!lock}
                onUpdated={setWedding}
                onLocked={setRefusedLock}
                onMessage={showToast}
              />
            )}
          </div>
          <fieldset disabled={!!lock} className="min-w-0 disabled:opacity-70">
            <EditorSections
              template={template}
              content={content}
              overrides={overrides}
              errors={errors}
              openSections={openSections}
              onToggleSection={toggleSection}
              onContent={updateContent}
              onOverrides={updateOverrides}
              onResetOverrides={() => {
                setOverrides(null);
                setDirty(true);
              }}
            />
          </fieldset>
        </aside>

        {/* Preview */}
        <section
          className={`min-w-0 flex-1 flex-col lg:flex ${pane === "preview" ? "flex" : "hidden"}`}
        >
          <div className="hidden h-[68px] shrink-0 items-center justify-between gap-3 border-b border-[#E6E9EF] px-5 lg:flex">
            <div className="flex items-center gap-2">
              {(
                [
                  ["mobile", "Mobile", Smartphone],
                  ["web", "Web", Monitor],
                ] as const
              ).map(([id, text, Icon]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  aria-pressed={mode === id}
                  aria-label={`${text} preview`}
                  className={`flex items-center gap-2 rounded-full p-0.5 transition-colors ${
                    mode === id ? "bg-[#EEF2F8] pr-3" : "hover:bg-[#F4F6FA]"
                  }`}
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1C2A5A] text-[#11151D]">
                    <Icon className="h-5 w-5" />
                  </span>
                  {mode === id && <span className="text-[15px] font-medium text-[#171A20]">{text}</span>}
                </button>
              ))}
            </div>
            {actions}
          </div>

          <div className="min-h-0 flex-1">
            {/* Remount when the pane is shown so the iframe measures a real size */}
            {(isDesktop || pane === "preview") && (
              <StudioPreview
                slug={template.slug}
                mode={activeMode}
                content={content}
                overrides={previewTheme}
              />
            )}
          </div>
        </section>
      </div>

      {liveUrl && <GoLiveModal url={liveUrl} onClose={() => setLiveUrl(null)} />}

      {changingTemplate && wedding && (
        <ChangeTemplateDialog
          wedding={wedding}
          onClose={() => setChangingTemplate(false)}
          onChanged={(moved) => {
            setChangingTemplate(false);
            // The studio is per template: reopen this wedding on its new design
            router.replace(studioHref(moved.templateId, moved.id));
          }}
        />
      )}

      <TemplateToast
        message={toast}
        tone={toastTone}
        onClose={() => setToast("")}
      />
    </div>
  );
}
