"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import TemplateRenderer from "@/app/component/wedding/TemplateRenderer";
import { getTemplateBySlug } from "@/app/data/wedding-templates";
import { toTemplateDefinition, weddingOverrides } from "@/app/lib/customization";
import { weddingToContent } from "@/app/lib/wedding-mapping";
import { useGetPublicWeddingQuery } from "@/app/services/api";
import { hasStatus } from "@/app/services/baseQuery";
import type { ApiWedding } from "@/app/types/wedding-api.types";

/** The couple's published site, from GET /weddings/public/:slug */
export default function PublicWeddingPage({ params }: { params: { slug: string } }) {
  const { data: wedding, error, isLoading, refetch, isFetching } = useGetPublicWeddingQuery(params.slug);

  const site = useMemo(() => {
    if (!wedding || wedding.publishStatus !== "published") return null;
    const design = getTemplateBySlug(wedding.template.slug);
    if (!design) return null;
    return {
      template: toTemplateDefinition(design, wedding.template),
      content: weddingToContent(wedding as ApiWedding, design),
      overrides: weddingOverrides(wedding),
    };
  }, [wedding]);

  useEffect(() => {
    if (site && wedding) document.title = `${wedding.coupleDisplayNames} | CantoX`;
  }, [site, wedding]);

  if (isLoading) {
    return <div className="min-h-screen bg-white" aria-busy="true" />;
  }

  // A network or server problem isn't the same as "not live": offer a retry
  if (error && !hasStatus(error, 404) && !hasStatus(error, 403)) {
    return (
      <Message title="We couldn't load this wedding site" text="Check your connection and try again.">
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

  if (!site) {
    return (
      <Message
        title="This wedding site isn't live"
        text="The link may be mistyped, or the couple hasn't published their website yet."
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

  return <TemplateRenderer template={site.template} content={site.content} overrides={site.overrides} placeholders={false} />;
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
