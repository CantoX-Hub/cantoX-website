"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, Monitor, Smartphone } from "lucide-react";
import TemplateToast from "@/app/component/templates/TemplateToast";
import EditorSections from "@/app/component/dashboard/templates/studio/EditorSections";
import GoLiveModal from "@/app/component/dashboard/templates/studio/GoLiveModal";
import StudioPreview, { type PreviewMode } from "@/app/component/dashboard/templates/studio/StudioPreview";
import { getTemplateBySlug } from "@/app/data/wedding-templates";
import { styleInput, toTemplateDefinition, weddingOverrides } from "@/app/lib/customization";
import { useMediaQuery } from "@/app/lib/use-media-query";
import { contentToWeddingInput, weddingToContent } from "@/app/lib/wedding-mapping";
import { emptyCore, resolveTheme, sectionForError, timeAgo, validateWedding } from "@/app/lib/wedding-utils";
import {
  useCreateWeddingMutation,
  useGetMyWeddingsQuery,
  useGetWeddingTemplateQuery,
  usePublishWeddingMutation,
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

/** /dashboard/templates/<backend template id>/edit */
export default function StudioPage({ params }: { params: { templateId: string } }) {
  const templateQuery = useGetWeddingTemplateQuery(params.templateId);
  const weddingsQuery = useGetMyWeddingsQuery();

  // The couple's site on this template, if they've saved one (newest first)
  const wedding = useMemo(
    () =>
      (weddingsQuery.data ?? [])
        .filter((w) => w.templateId === params.templateId)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] ?? null,
    [weddingsQuery.data, params.templateId]
  );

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
  if (error || (apiTemplate && !template)) {
    const missing = hasStatus(error, 404) || (apiTemplate && !template);
    return (
      <FullScreen>
        <p className="text-[15px] font-medium text-[#11151D]">
          {missing ? "This template isn't available." : getErrorMessage(error, "We couldn't open the editor.")}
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

  if (!template || !weddingsQuery.data) {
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
  switch (getErrorCode(error)) {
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
  const [updateWedding] = useUpdateWeddingMutation();
  const [publishWedding] = usePublishWeddingMutation();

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

  const showToast = (text: string, tone: "ok" | "error" = "ok") => {
    setToast(text);
    setToastTone(tone);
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

    setSaving(goLive ? "live" : "draft");
    let step: "save" | "publish" = "save";
    try {
      // 1. Content, banners and style in one request. The first save creates the draft,
      //    which puts it in My templates.
      const style = styleInput(template.customizationSchema, overrides, wedding);
      let saved = wedding
        ? await updateWedding({ id: wedding.id, input: { ...contentToWeddingInput(content), ...style } }).unwrap()
        : await createWedding({
            templateId: template.id,
            ...contentToWeddingInput(content, { forCreate: true }),
            ...style,
            ...(style.customizations ? {} : { customizations: undefined }),
          }).unwrap();
      setWedding(saved);
      setDirty(false);

      // 2. Publish (Premium templates need an entitlement here, not for drafts)
      if (goLive && saved.publishStatus !== "published") {
        step = "publish";
        saved = await publishWedding(saved.id).unwrap();
        setWedding(saved);
      }

      if (goLive) setLiveUrl(`${window.location.origin}/wedding/${saved.slug}`);
      else showToast("Draft saved");
    } catch (e) {
      showToast(saveErrorMessage(e, step === "publish"), "error");
    } finally {
      setSaving(null);
    }
  };

  const leave = () => {
    if (dirty && !window.confirm("You have unsaved changes. Leave without saving?")) return;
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
      <button
        type="button"
        onClick={() => save(false)}
        disabled={!!saving}
        className="h-10 rounded-[4px] bg-[#F1F5F9] px-3 text-[13px] font-semibold text-[#11151D] hover:bg-[#E7EBEF] disabled:cursor-wait disabled:opacity-60 sm:px-4 sm:text-[14px]"
      >
        {saving === "draft" ? "Saving…" : "Save as draft"}
      </button>
      <button
        type="button"
        onClick={() => save(true)}
        disabled={!!saving}
        className="h-10 rounded-[4px] bg-[#C9933A] px-3 text-[13px] font-semibold text-white hover:bg-[#B78628] disabled:cursor-wait disabled:opacity-60 sm:px-4 sm:text-[14px]"
      >
        {saving === "live" ? "Publishing…" : isLive ? "Update site" : "Go live"}
      </button>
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
          </div>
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

      <TemplateToast
        message={toast}
        tone={toastTone}
        onClose={() => setToast("")}
      />
    </div>
  );
}
