"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
import TemplateRenderer from "@/app/component/wedding/TemplateRenderer";
import { getTemplateBySlug } from "@/app/data/wedding-templates";
import { toTemplateDefinition, weddingOverrides } from "@/app/lib/customization";
import { weddingToContent } from "@/app/lib/wedding-mapping";
import { useGetWeddingPreviewQuery } from "@/app/services/api";
import { hasStatus } from "@/app/services/baseQuery";

/** A draft shared before going live, from GET /weddings/preview/:token */
export default function WeddingPreviewPage({ params }: { params: { token: string } }) {
  const { data: wedding, error, isLoading, refetch, isFetching } = useGetWeddingPreviewQuery(params.token);

  const site = useMemo(() => {
    if (!wedding) return null;
    const design = getTemplateBySlug(wedding.template.slug);
    if (!design) return null;
    return {
      template: toTemplateDefinition(design, wedding.template),
      content: weddingToContent(wedding, design),
      overrides: weddingOverrides(wedding),
    };
  }, [wedding]);

  useEffect(() => {
    if (site && wedding) document.title = `Preview: ${wedding.coupleDisplayNames || "Wedding website"} | CantoX`;
  }, [site, wedding]);

  if (isLoading) {
    return <div className="min-h-screen bg-white" aria-busy="true" />;
  }

  if (error && !hasStatus(error, 404)) {
    return (
      <Message title="We couldn't load this preview" text="Check your connection and try again.">
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="mt-6 rounded-[4px] bg-[#C99532] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#B78628] disabled:opacity-60"
        >
          {isFetching ? "Trying again…" : "Try again"}
        </button>
      </Message>
    );
  }

  if (!site || !wedding) {
    return (
      <Message
        title="This preview link isn't working"
        text="The couple may have reset their preview link. Ask them for a new one."
      >
        <Link
          href="/"
          className="mt-6 rounded-[4px] bg-[#C99532] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#B78628]"
        >
          Go to Canto
        </Link>
      </Message>
    );
  }

  const isLive = wedding.publishStatus === "published";

  return (
    <>
      <div className="sticky top-0 z-50 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 bg-[#11151D] px-4 py-2 text-center text-[12px] text-white">
        <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          Private preview: only people with this link can see it.
          {!isLive && " This site isn't live yet."}
        </span>
        {isLive && (
          <Link href={`/wedding/${wedding.slug}`} className="font-semibold text-[#E8C27A] underline-offset-2 hover:underline">
            See the live site
          </Link>
        )}
      </div>
      <TemplateRenderer template={site.template} content={site.content} overrides={site.overrides} placeholders={false} />
    </>
  );
}

function Message({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
      <h1 className="text-[28px] text-[#171A20]">{title}</h1>
      <p className="mt-3 max-w-[420px] text-[14px] text-[#6B7280]">{text}</p>
      {children}
    </main>
  );
}
