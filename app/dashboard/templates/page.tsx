"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import LibraryCard, { LibraryCardSkeleton } from "@/app/component/dashboard/templates/LibraryCard";
import { TemplatePreviewPanel } from "@/app/component/templates/TemplatePreviewPanel";
import { getTemplateBySlug } from "@/app/data/wedding-templates";
import { toTemplateDefinition } from "@/app/lib/customization";
import { useWeddingTemplates, type LibraryTemplate } from "@/app/lib/use-wedding-templates";
import { useGetMyWeddingsQuery } from "@/app/services/api";
import { getErrorMessage } from "@/app/services/baseQuery";
import type { ApiWedding } from "@/app/types/wedding-api.types";
import type { TemplateTier } from "@/app/types/wedding.types";

type MainTab = "my" | "library";
type TierFilter = "All" | TemplateTier;

const TIER_FILTERS: TierFilter[] = ["All", "Free", "Premium"];

export default function DashboardTemplatesPage() {
  const router = useRouter();
  const [tab, setTab] = useState<MainTab>("my");
  const [tier, setTier] = useState<TierFilter>("All");
  const [selected, setSelected] = useState<LibraryTemplate | null>(null);
  const [open, setOpen] = useState(false);

  // Library: GET /templates (filtered by tier on the backend). "All" also names the cards in My templates.
  const all = useWeddingTemplates("All");
  const library = useWeddingTemplates(tier);

  // The couple's saved sites (GET /me/weddings), newest first
  const weddingsQuery = useGetMyWeddingsQuery();
  const weddings = useMemo(
    () => [...(weddingsQuery.data ?? [])].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [weddingsQuery.data]
  );
  const weddingFor = (templateId: string): ApiWedding | undefined => weddings.find((w) => w.templateId === templateId);

  // A template is "mine" once a wedding has been saved on it (as a draft or live).
  // The wedding carries its template, so this works for templates no longer in the Library too.
  const myTemplates = useMemo(
    () =>
      weddings
        .filter((w, i) => weddings.findIndex((x) => x.templateId === w.templateId) === i)
        .flatMap((wedding): (LibraryTemplate & { wedding: ApiWedding })[] => {
          const design = getTemplateBySlug(wedding.template.slug);
          if (!design) return [];
          return [{ template: toTemplateDefinition(design, wedding.template), design, wedding }];
        }),
    [weddings]
  );

  const openPanel = (item: LibraryTemplate) => {
    setSelected(item);
    setOpen(true);
  };

  // Templates with a saved wedding are edited; the rest are started with "Get access"
  const started = selected ? !!weddingFor(selected.template.id) : false;

  // The wedding itself is created on the first save in the editor
  const openEditor = () => {
    if (!selected) return;
    setOpen(false);
    router.push(`/dashboard/templates/${selected.template.id}/edit`);
  };

  const action = { label: started ? "Edit template" : "Get access", onClick: openEditor };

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
                status={item.wedding.publishStatus === "published" ? "live" : "draft"}
                onOpen={() => openPanel(item)}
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
              <LibraryCard key={item.template.id} template={item.template} onOpen={() => openPanel(item)} />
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
          action={action}
        />
      )}
    </div>
  );
}
