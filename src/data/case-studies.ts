import { projects, type Project } from "./portfolio";

export type CaseMedia = {
  id: string;
  label: string;
  alt?: string;
  format: "wide" | "portrait" | "detail" | "screen" | "capture" | "reel";
  src?: string;
  width?: number;
  height?: number;
  note?: string;
};

export type CaseSection = {
  id: string;
  number?: string;
  title: string;
  lcd?: string;
  paragraphs?: string[];
  specs?: { value: string; label: string }[];
  items?: string[];
  itemStyle?: "system" | "principles" | "results";
  emphasis?: string;
  iterations?: { version: string; title: string; detail: string }[];
  reflection?: string;
  media?: CaseMedia[];
  mediaLayout?: "training-flow";
  exhibition?: "sandbox" | "atlas" | "blueprint";
};

export type CaseStudy = {
  project: Project;
  description: string;
  heroLcd?: string;
  quickLinks?: { label: string; href: string }[];
  heroMedia: CaseMedia;
  sections: CaseSection[];
  nextProject: Project;
};

export const fitnessAi: CaseStudy = {
  project: projects[0],
  description:
    "A native WeChat Mini Program for strength training — single-exercise focus, 3D form cues and readable progress.",
  heroLcd: "02 / BUILD · FITNESS AI v0.4.0",
  quickLinks: [
    { label: "Live Reel", href: "#hero-reel" },
    { label: "01 Try It Live", href: "#try-it-live" },
    { label: "03 29-Exercise Atlas", href: "#system" },
    { label: "04 8-Week Plan & Recovery", href: "#design" },
    { label: "06 Iteration", href: "#iteration" },
  ],
  heroMedia: {
    id: "01",
    label: "LIVE PRODUCT REEL · v0.4.0",
    alt: "Code-generated animated showcase of Fitness AI v0.4.0 WeChat Mini Program",
    format: "reel",
    note: "1:1 interactive reel of the finished WeChat Mini Program v0.4.0 (Today → 3D Guide Drawer → PR & Rest Dock → Canvas Poster → Analytics).",
  },
  sections: [
    {
      id: "overview",
      title: "OVERVIEW",
      lcd: "02 / BUILD · OVERVIEW",
      paragraphs: [
        "Fitness AI is a native WeChat Mini Program built to remove friction between workout planning, weight logging, rest timing and progression analysis.",
        "Designed and developed as an ongoing personal experiment combining product thinking and real training habits.",
      ],
      specs: [
        { value: "09", label: "Native WXML Pages" },
        { value: "29", label: "3D Exercise Guides" },
        { value: "56", label: "Automated Checks" },
        { value: "Local-First", label: "Zero External API" },
      ],
    },
    {
      id: "try-it-live",
      number: "01",
      title: "TRY IT LIVE",
      lcd: "01 / TRY IT LIVE · SANDBOX",
      paragraphs: [
        "Instead of leaving the case study as static screens, you can run a full training loop right here — inspect 3D exercise cues, adjust loads, trigger PR badges with a live rest timer and export a real Canvas workout poster.",
      ],
      exhibition: "sandbox",
    },
    {
      id: "problem",
      number: "02",
      title: "PROBLEM",
      lcd: "02 / PROBLEM · TRAINING FRICTION",
      paragraphs: [
        "During training, workout plans, weight and rep logging, rest timing and training history often sit in separate tools or workflows.",
        "Fitness AI brings these frequent actions into one focused mobile experience.",
      ],
    },
    {
      id: "system",
      number: "03",
      title: "SYSTEM & 29-EXERCISE ATLAS",
      lcd: "03 / SYSTEM · 29-EXERCISE ATLAS",
      itemStyle: "system",
      items: [
        "Workout planning & schedule",
        "Single-exercise focus mode",
        "29 3D form & muscle guides",
        "Rule-based weight & warm-up math",
        "Live rest countdown dock",
        "NEW PR & Epley 1RM trends",
        "Nutrition & bodyweight tracking",
        "Minimal Canvas workout poster",
      ],
      exhibition: "atlas",
    },
    {
      id: "design",
      number: "04",
      title: "PERIODIZATION & RECOVERY",
      lcd: "04 / PLAN · 8-WEEK & RECOVERY",
      itemStyle: "principles",
      items: [
        "8-week 3-block progression cadence",
        "Automated Week 5 deload safeguard",
        "Daily protein target & supplement loop",
        "Brief actions sized for gym rest windows",
      ],
      exhibition: "blueprint",
    },
    {
      id: "development",
      number: "05",
      title: "AI-ASSISTED DEVELOPMENT",
      lcd: "05 / DEVELOPMENT · RULE ENGINE",
      paragraphs: [
        "Fitness AI was developed through an iterative AI-assisted workflow — spanning product architecture, 56 automated regression checks and native WXML/WXSS refinement.",
        "All weight recommendations and warm-up calculations run locally via deterministic progressive-overload rules; no external AI API is called during training.",
      ],
      emphasis: "Human direction + AI-assisted development.",
    },
    {
      id: "iteration",
      number: "06",
      title: "ITERATION",
      lcd: "06 / ITERATION · v0.1 TO v0.4.0",
      iterations: [
        {
          version: "V0.1",
          title: "Core workout flow established.",
          detail:
            "Workout planning, exercise logging and a basic training flow, with local saving and history.",
        },
        {
          version: "V0.2–0.2.1",
          title: "Stability and training experience refined.",
          detail:
            "Fixed refresh persistence and timer activation after set completion; added vibration controls, a session summary and detailed history.",
        },
        {
          version: "V0.3",
          title: "More guidance at the point of input.",
          detail:
            "Rule-based weight estimation, weight and rep validation, and missing-input reminders.",
        },
        {
          version: "V0.4.0",
          title: "Native WeChat Mini Program & full training loop.",
          detail:
            "Migrated to native WXML/WXSS with 9 pages, single-exercise focus mode, 29 3D form guides, live rest dock, Gym Dark mode, Epley 1RM trends and minimal Canvas workout poster generation.",
        },
      ],
    },
    {
      id: "result",
      number: "07",
      title: "RESULT / REFLECTION",
      lcd: "07 / RESULT · REFLECTION",
      paragraphs: [
        "The current version connects the full training flow:",
        "Plan → Train → Log → Rest → Complete → Share Poster.",
        "The design priority became reducing friction between sets: keeping core actions brief, legible and effortless enough to fit inside real gym rest windows.",
      ],
      reflection:
        "This project shifted my use of AI from a question-and-answer tool to a development collaborator. It also sharpened my focus on removing obstacles from the core task.",
    },
  ],
  nextProject: projects[1],
};
