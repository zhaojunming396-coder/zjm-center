import type { Metadata } from "next";
import { HomeStudy } from "@/components/home-studies/home-study";

export const metadata: Metadata = {
  title: "Homepage A — Photography-led / Junming Zhao",
  description: "A photography-led homepage study for Junming Zhao's portfolio.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function PhotographyLedPreview() {
  return <HomeStudy version="a" />;
}
