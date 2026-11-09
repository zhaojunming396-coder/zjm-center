import type { Metadata } from "next";
import { HomeStudy } from "@/components/home-studies/home-study";

export const metadata: Metadata = {
  title: "Homepage B — Identity-led / Junming Zhao",
  description: "An identity-led homepage study for Junming Zhao's portfolio.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function IdentityLedPreview() {
  return <HomeStudy version="b" />;
}
