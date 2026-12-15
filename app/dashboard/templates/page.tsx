"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useConfirm } from "@/app/component/common/ConfirmProvider";
import ChangeTemplateDialog from "@/app/component/dashboard/templates/ChangeTemplateDialog";
import DuplicateWeddingDialog from "@/app/component/dashboard/templates/DuplicateWeddingDialog";
import LibraryCard, { LibraryCardSkeleton } from "@/app/component/dashboard/templates/LibraryCard";
import { TemplatePreviewPanel } from "@/app/component/templates/TemplatePreviewPanel";
import { getTemplateBySlug } from "@/app/data/wedding-templates";
import { toTemplateDefinition } from "@/app/lib/customization";
import { templateHighlights } from "@/app/lib/template-highlights";
import { useWeddingTemplates, type LibraryTemplate } from "@/app/lib/use-wedding-templates";
import TemplateToast from "@/app/component/templates/TemplateToast";
import { useDashboard } from "@/app/component/dashboard/DashboardContext";
import { COUPLE_WEDDING_LIMIT, studioHref } from "@/app/lib/studio-href";
import { LOCK_COPY, lockFromError } from "@/app/lib/wedding-access";
import {
  useArchiveWeddingMutation,
  useGetMyWeddingsQuery,
  useUnpublishWeddingMutation,
} from "@/app/services/api";
import { getErrorCode, getErrorMessage, hasStatus } from "@/app/services/baseQuery";
import type { ApiWedding } from "@/app/types/wedding-api.types";
import type { TemplateTier } from "@/app/types/wedding.types";

type MainTab = "my" | "library";
type TierFilter = "All" | TemplateTier;

const TIER_FILTERS: TierFilter[] = ["All", "Free", "Premium"];

export default function DashboardTemplatesPage() {
  const router = useRouter();
  const confirm = useConfirm();
  const [tab, setTab] = useState<MainTab>("my");
  const [tier, setTier] = useState<TierFilter>("All");
  const [selected, setSelected] = useState<LibraryTemplate | null>(null);
  const [open, setOpen] = useState(false);
  const [openedFrom, setOpenedFrom] = useState<MainTab>("library");
  const [selectedWeddingId, setSelectedWeddingId] = useState<string | null>(null);
  const [unpublishWedding, { isLoading: unpublishing }] = useUnpublishWeddingMutation();
  const [archiveWedding, { isLoading: archiving }] = useArchiveWeddingMutation();
  const { role } = useDashboard();
  const [changing, setChanging] = useState<ApiWedding | null>(null);
  const [duplicating, setDuplicating] = useState<ApiWedding | null>(null);
  const [toast, setToast] = useState("");
  const [toastTone, setToastTone] = useState<"ok" | "error">("ok");
  const showToast = (text: string, tone: "ok" | "error" = "ok") => {
    setToast(text);
    setToastTone(tone);
  };

  // Library: GET /templates (filtered by tier on the backend). "All" also names the cards in My templates.
  const all = useWeddingTemplates("All");
  const library = useWeddingTemplates(tier);

  // The couple's saved sites (GET /me/weddings), newest first
  const weddingsQuery = useGetMyWeddingsQuery();
  const weddings = useMemo(
    () => [...(weddingsQuery.data ?? [])].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [weddingsQuery.data]
  );

  // One card per saved wedding (draft or live). Planners can have many, even on the same
  // template; couples up to 2. The wedding carries its template, so this works for
  // templates no longer in the Library too.
  const myTemplates = useMemo(
    () =>
      weddings.flatMap((wedding): (LibraryTemplate & { wedding: ApiWedding })[] => {
        const design = getTemplateBySlug(wedding.template.slug);
        if (!design) return [];
        return [{ template: toTemplateDefinition(design, wedding.template), design, wedding }];
      }),
    [weddings]
  );

  const openPanel = (item: LibraryTemplate, from: MainTab, weddingId?: string) => {
    setSelected(item);
    setOpenedFrom(from);
    setSelectedWeddingId(weddingId ?? null);
    setOpen(true);
  };

  // The site behind the open My-templates card, read fresh so it updates after unpublishing
  const selectedWedding = selectedWeddingId ? weddings.find((w) => w.id === selectedWeddingId) : undefined;
  const isLive = openedFrom === "my" && selectedWedding?.publishStatus === "published";

  const unpublish = async () => {
    if (!selectedWedding || unpublishing) return;
    const ok = await confirm({
      title: "Unpublish site",
      message: "Guests won't be able to open your site until you go live again.",
      confirmLabel: "Unpublish",
    });
    if (!ok) return;
    try {
      await unpublishWedding(selectedWedding.id).unwrap();
      showToast("Your site is offline and saved as a draft");
    } catch (e) {
      const lock = lockFromError(e);
      showToast(lock ? LOCK_COPY[lock].error : getErrorMessage(e, "We couldn't unpublish your site. Please try again."), "error");
    }
  };

  // Archive (soft delete): the site leaves My templates and its link stops working
  const archive = async () => {
    if (!selectedWedding || archiving) return;
    const name = selectedWedding.coupleDisplayNames?.trim();
    const ok = await confirm({
      title: "Delete website",
      message:
        `Are you sure you want to delete ${name ? `${name}'s` : "this"} wedding website?` +
        (selectedWedding.publishStatus === "published" ? " It's live now and guests will no longer be able to open it." : "") +
        (isCouple ? " This frees up one of your website slots." : "") +
        " This can't be undone from the dashboard.",
      confirmLabel: "Delete website",
    });
    if (!ok) return;
    try {
      await archiveWedding(selectedWedding.id).unwrap();
      setOpen(false);
      setSelectedWeddingId(null);
      showToast("Wedding website deleted");
    } catch (e) {
      showToast(
        getErrorCode(e) === "VIEWER_READ_ONLY" || hasStatus(e, 403)
          ? "Only the owner of this website can delete it."
          : getErrorMessage(e, "We couldn't delete this website. Please try again."),
        "error"
      );
    }
  };

  const goToStudio = (templateId: string, weddingId?: string) => {
    setOpen(false);
    router.push(studioHref(templateId, weddingId));
  };

  const isCouple = role === "couple";

  // The wedding itself is created on the first save in the studio
  const getAccess = () => {
    if (!selected) return;
    const templateId = selected.template.id;

    // Planners: every "Get access" starts a new wedding, even on a template they already use
    if (!isCouple) return goToStudio(templateId);

    // Couples: a website already on this template is opened rather than doubled
    const existing = weddings.find((w) => w.templateId === templateId);
    if (existing) return goToStudio(templateId, existing.id);

    // Couples can have up to 2 websites (only 1 live at a time)
    if (weddings.length >= COUPLE_WEDDING_LIMIT) {
      setOpen(false);
      showToast(
        `You can have up to ${COUPLE_WEDDING_LIMIT} wedding websites. Open one from My templates to keep editing it.`,
        "error"
      );
      return;
    }
    goToStudio(templateId);
  };

  // My templates are edited; anything opened from the Library is always "Get access"
  const action =
    openedFrom === "my"
      ? {
          // An expired site opens read-only in the studio
          label: selectedWedding?.entitlementStatus === "expired" ? "View website" : "Edit template",
          onClick: () => selected && goToStudio(selected.template.id, selectedWeddingId ?? undefined),
        }
      : { label: "Get access", onClick: getAccess, tone: "primary" as const };

  return (
    <div>
      <h1 className="text-[24px] text-[#060D18] sm:text-[28px]">Wedding websites</h1>

      {/* Main tabs */}
      <div role="tablist" aria-label="Templates" className="mt-8 grid grid-cols-2 border-b border-[#D5D9E0] sm:mt-10">
        {(
          [
            ["my", "My templates"],
            ["library", "Library"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`relative pb-3 text-left text-[15px] transition-colors ${
              tab === id ? "font-semibold text-[#060D18]" : "text-[#9CA3AF] hover:text-[#555]"
            }`}
          >
            {label}
            {tab === id && <span className="absolute -bottom-px left-0 h-[2px] w-full bg-[#060D18]" />}
          </button>
        ))}
      </div>

      {tab === "library" && (
        <div className="mt-5 flex border-b border-[#D5D9E0]">
          {TIER_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={tier === filter}
              onClick={() => setTier(filter)}
              className={`relative min-w-[84px] pb-3 pt-2 text-[15px] transition-colors sm:min-w-[126px] ${
                tier === filter ? "font-semibold text-[#060D18]" : "text-[#B1B1B1] hover:text-[#555]"
              }`}
            >
              {filter}
              {tier === filter && (
                <span className="absolute -bottom-px left-0 h-[2px] w-full bg-[#060D18]" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* My templates */}
      {tab === "my" &&
        (weddingsQuery.isLoading ? (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <LibraryCardSkeleton key={i} />
            ))}
          </div>
        ) : weddingsQuery.error ? (
          <div role="alert" className="flex flex-col items-center py-24 text-center">
            <p className="text-[14px] text-[#6B7280]">
              {getErrorMessage(weddingsQuery.error, "We couldn't load your templates.")}
            </p>
            <button
              type="button"
              onClick={() => weddingsQuery.refetch()}
              disabled={weddingsQuery.isFetching}
              className="mt-3 rounded-md border border-[#D5D9E0] px-4 py-2 text-[14px] font-medium text-[#060D18] transition-colors hover:bg-[#F4F5F7] disabled:opacity-60"
            >
              {weddingsQuery.isFetching ? "Trying again…" : "Try again"}
            </button>
          </div>
        ) : myTemplates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Image src="/dashboard/empty.png" alt="" width={106} height={112} />
            <h2 className="mt-5 text-[16px] text-[#060D18]">It&apos;s empty here</h2>
            <p className="mt-2 text-[12px] text-[#4B5563]">
              You don&apos;t have any recent template, go to{" "}
              <button
                type="button"
                onClick={() => setTab("library")}
                className="text-[#C99532] underline-offset-2 hover:underline"
              >
                &ldquo;Templates&rdquo;
              </button>{" "}
              to get started
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {myTemplates.map((item) => (
              <LibraryCard
                key={item.wedding.id}
                template={item.template}
                weddingName={item.wedding.coupleDisplayNames}
                expired={item.wedding.entitlementStatus === "expired"}
                status={item.wedding.publishStatus === "published" ? "live" : "draft"}
                onOpen={() => openPanel(item, "my", item.wedding.id)}
              />
            ))}
          </div>
        ))}

      {/* Library */}
      {tab === "library" && (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {library.isLoading ? (
            Array.from({ length: 4 }).map((_, i) => <LibraryCardSkeleton key={i} />)
          ) : library.error ? (
            <div role="alert" className="col-span-full flex flex-col items-center py-12 text-center">
              <p className="text-[14px] text-[#6B7280]">
                {getErrorMessage(library.error, "We couldn't load the templates.")}
              </p>
              <button
                type="button"
                onClick={() => library.refetch()}
                disabled={library.isFetching}
                className="mt-3 rounded-md border border-[#D5D9E0] px-4 py-2 text-[14px] font-medium text-[#060D18] transition-colors hover:bg-[#F4F5F7] disabled:opacity-60"
              >
                {library.isFetching ? "Trying again…" : "Try again"}
              </button>
            </div>
          ) : library.templates.length === 0 ? (
            <p className="col-span-full py-12 text-center text-[14px] text-[#6B7280]">
              No templates in this category yet.
            </p>
          ) : (
            library.templates.map((item) => (
              <LibraryCard key={item.template.id} template={item.template} onOpen={() => openPanel(item, "library")} />
            ))
          )}
        </div>
      )}

      {selected && (
        <TemplatePreviewPanel
          open={open}
          onClose={() => setOpen(false)}
          name={selected.template.name}
          tier={selected.template.tier}
          rating={selected.template.rating}
          previewUrl={`/preview/${selected.template.slug}`}
          features={selected.template.features}
          exclusiveFeatures={selected.template.exclusiveFeatures}
          description={selected.template.description}
          highlights={templateHighlights(selected.template)}
          action={{ ...action, disabled: unpublishing || archiving }}
          secondaryActions={
            openedFrom === "my" && selectedWedding
              ? [
                  // An expired plan turns template changes off
                  ...(selectedWedding.entitlementStatus !== "expired"
                    ? [
                        {
                          label: "Change template",
                          tone: "neutral" as const,
                          onClick: () => setChanging(selectedWedding),
                          disabled: unpublishing || archiving,
                        },
                      ]
                    : []),
                  {
                    label: "Duplicate",
                    tone: "neutral" as const,
                    onClick: () => setDuplicating(selectedWedding),
                    disabled: unpublishing || archiving,
                  },
                  ...(isLive
                    ? [{ label: unpublishing ? "Unpublishing…" : "Unpublish", onClick: unpublish, disabled: unpublishing || archiving }]
                    : []),
                  { label: archiving ? "Deleting…" : "Delete website", onClick: archive, disabled: unpublishing || archiving },
                ]
              : []
          }
        />
      )}

      {changing && (
        <ChangeTemplateDialog
          wedding={changing}
          onClose={() => setChanging(null)}
          onChanged={(moved) => {
            setChanging(null);
            // Straight into the studio on the new design
            goToStudio(moved.templateId, moved.id);
          }}
        />
      )}

      {duplicating && (
        <DuplicateWeddingDialog
          wedding={duplicating}
          atLimit={isCouple && weddings.length >= COUPLE_WEDDING_LIMIT}
          onClose={() => setDuplicating(null)}
          onDuplicated={(copy) => {
            setDuplicating(null);
            // Into the studio to fill in the new draft
            goToStudio(copy.templateId, copy.id);
          }}
        />
      )}

      <TemplateToast message={toast} tone={toastTone} onClose={() => setToast("")} />
    </div>
  );
}
