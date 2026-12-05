import { instagram } from "@/lib/site";

export type Project = {
  id: string;
  title: string;
  category: string;
  year: string;
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  imageSources?: { src: string; width: number }[];
  href: string;
};

export const profile = {
  name: "JUNMING ZHAO",
  role: "VISUAL CREATOR & CREATIVE TECHNOLOGIST",
  disciplines: "AI / CODE / IMAGE / SOUND",
  about:
    "I'm Junming Zhao, a visual creator and creative technologist studying Music Digital Media at Xi'an Conservatory of Music.\n\nI work between photography and interactive media, looking for how pictures, systems and interaction can belong together.\n\nI use AI-assisted development to turn ideas into working prototypes, then shape them through use.",
  year: "2026",
};

export const projects: Project[] = [
  {
    id: "01",
    title: "FITNESS AI",
    href: "/work/fitness-ai",
    category: "AI / PRODUCT",
    year: "2026",
    image: "/images/fitness-ai/fitness-weight-reps.png",
    imageWidth: 780,
    imageHeight: 1688,
    imageAlt: "The real workout interface with weight and repetition inputs, showing a demonstration record.",
  },
  {
    id: "02",
    title: "PHOTOGRAPHY",
    href: "/photography",
    category: "IMAGE / ARCHIVE",
    year: "2024–2026",
    image: "/photography/higher-ground/_derived/002-02-960.webp",
    imageWidth: 1620,
    imageHeight: 1080,
    imageSources: [
      { src: "/photography/higher-ground/_derived/002-02-960.webp", width: 960 },
      { src: "/photography/higher-ground/_derived/002-02-1600.webp", width: 1600 },
    ],
    imageAlt: "Buildings and timber walkways on a rocky mountainside disappearing into mist, from HIGHER GROUND.",
  },
];

// Set actual social profile URLs or a mailto address; keep null until configured.
// Unconfigured channels stay hidden until real contact details are provided.
export const socialLinks: { label: string; href: string | null }[] = [
  { label: "INSTAGRAM", href: instagram.href },
  { label: "GITHUB", href: null },
  { label: "EMAIL", href: null },
  { label: "WECHAT", href: null },
];
