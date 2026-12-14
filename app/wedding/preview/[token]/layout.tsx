import type { Metadata } from "next";

// Private draft previews must never show up in search results
export const metadata: Metadata = {
  title: "Wedding website preview | CantoX",
  robots: { index: false, follow: false },
};

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return children;
}
