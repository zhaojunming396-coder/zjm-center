import { PhotographyNavigation } from "@/components/photography/archive-navigation";

export default function PhotographyLayout({ children }: { children: React.ReactNode }) {
  return <PhotographyNavigation>{children}</PhotographyNavigation>;
}
