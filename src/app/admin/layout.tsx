import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel KOVA" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f7f2e9] font-sans text-ink">{children}</div>;
}
