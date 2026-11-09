import { pageMetadata } from "@/lib/site";
import { CaseStudy } from "@/components/case-study/case-study";
import { fitnessAi } from "@/data/case-studies";

export const metadata = pageMetadata("/work/fitness-ai", "Fitness AI — Junming Zhao", fitnessAi.description);

export default function FitnessAiPage() {
  return <CaseStudy study={fitnessAi} />;
}
