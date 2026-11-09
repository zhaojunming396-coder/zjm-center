import { projects, type Project } from "./portfolio";

export type CaseMedia = {
  id: string;
  label: string;
  alt: string;
  format: "wide" | "portrait" | "detail" | "screen" | "capture";
  src: string;
  width?: number;
  height?: number;
  note?: string;
};

export type CaseSection = {
  id: string;
  number?: string;
  title: string;
  paragraphs?: string[];
  items?: string[];
  itemStyle?: "system" | "principles" | "results";
  emphasis?: string;
  iterations?: { version: string; title: string; detail: string }[];
  reflection?: string;
  media?: CaseMedia[];
  mediaLayout?: "training-flow";
};

export type CaseStudy = {
  project: Project;
  description: string;
  heroMedia: CaseMedia;
  sections: CaseSection[];
  nextProject: Project;
};

export const fitnessAi: CaseStudy = {
  project: projects[0],
  description:
    "A personal training system designed around real workout habits.",
  heroMedia: {
    id: "01",
    label: "TRAINING INTERFACE",
    src: "/images/fitness-ai/fitness-home.png",
    alt: "The running training app's today screen, showing the upper-body plan, warm-up and start-workout action",
    format: "screen",
    width: 780,
    height: 1688,
    note: "Actual H5 interface · 390 × 844 viewport",
  },
  sections: [
    {
      id: "overview",
      title: "OVERVIEW",
      paragraphs: [
        "Fitness AI is a personal training tool designed to simplify workout planning, tracking and progression.",
        "Designed and developed as an ongoing personal experiment combining product thinking and real training habits.",
      ],
    },
    {
      id: "problem",
      number: "01",
      title: "PROBLEM",
      paragraphs: [
        "During training, workout plans, weight and rep logging, rest timing and training history often sit in separate tools or workflows.",
        "Fitness AI brings these frequent actions into one simple mobile experience.",
      ],
    },
    {
      id: "system",
      number: "02",
      title: "SYSTEM",
      mediaLayout: "training-flow",
      itemStyle: "system",
      items: [
        "Workout planning",
        "Exercise library",
        "Weight & rep tracking",
        "Rest timer",
        "Training history",
        "Training completion",
        "Reminder / validation",
        "Estimated training weights",
      ],
      media: [
        {
          id: "02B",
          label: "ACTIVE WORKOUT",
          src: "/images/fitness-ai/fitness-weight-reps.png",
          alt: "A real lat-pulldown entry with the app's recommended 45kg, 12 repetitions and RIR 2 selected in an isolated demonstration session",
          format: "screen",
          width: 780,
          height: 1688,
          note: "Weight and rep logging during training.",
        },
        {
          id: "02A",
          label: "WORKOUT PLAN",
          src: "/images/fitness-ai/fitness-plan.png",
          alt: "The real workout-detail screen showing warm-up, exercise targets, rest duration and RIR",
          format: "screen",
          width: 780,
          height: 1688,
          note: "Training structure before a session.",
        },
        {
          id: "02C",
          label: "SESSION SUMMARY",
          src: "/images/fitness-ai/fitness-completion.png",
          alt: "The app-generated workout summary after saving two demonstration sets, showing 2 of 18 sets and a calculated volume of 780 kg-repetitions",
          format: "screen",
          width: 780,
          height: 1688,
          note: "A saved session with two demonstration sets.",
        },
      ],
    },
    {
      id: "design",
      number: "03",
      title: "DESIGN",
      itemStyle: "principles",
      items: [
        "Mobile-first",
        "Simple interactions",
        "Fast logging during workouts",
        "Minimal interruption during training",
      ],
      media: [
        {
          id: "03",
          label: "SET COMPLETE / REST TIMER",
          src: "/images/fitness-ai/fitness-rest-timer.png",
          alt: "The actual active-workout screen after completing a demonstration set, with 90 seconds of rest, a skip action and exercise navigation",
          format: "screen",
          width: 780,
          height: 1688,
          note: "操作演示 · 完成一组后由 App 自动启动休息计时",
        },
        {
          id: "04",
          label: "INPUT / VALIDATION",
          src: "/images/fitness-ai/fitness-validation-detail.png",
          alt: "An unedited component screenshot containing set number, weight and repetition inputs, all RIR options, completion action, and the real missing-field validation message",
          format: "capture",
          width: 648,
          height: 620,
          note: "原生局部截图 · 保留字段、操作和错误提示上下文",
        },
      ],
    },
    {
      id: "development",
      number: "04",
      title: "AI-ASSISTED DEVELOPMENT",
      paragraphs: [
        "Fitness AI was developed through an iterative AI-assisted workflow.",
        "AI supported rapid prototyping, interface implementation, debugging, interaction iteration and code refinement.",
        "The current weight recommendations are rule-based; no AI model is connected.",
      ],
      emphasis: "Human direction + AI-assisted development.",
    },
    {
      id: "iteration",
      number: "05",
      title: "ITERATION",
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
            "Fixed refresh persistence and timer activation after set completion; added vibration controls, a session summary and detailed history. Fixed horizontal overflow on mobile.",
        },
        {
          version: "LATER ITERATIONS",
          title: "More guidance at the point of input.",
          detail:
            "Rule-based weight estimation, weight and rep validation, and missing-input reminders.",
        },
      ],
    },
    {
      id: "result",
      number: "06",
      title: "RESULT / REFLECTION",
      paragraphs: [
        "The current version connects the full training flow:",
        "Plan → Train → Log → Rest → Complete → Review.",
        "The design priority became reducing friction during training: keeping core actions brief enough to fit between sets, rather than adding more features.",
      ],
      reflection:
        "This project shifted my use of AI from a question-and-answer tool to a development collaborator. It also sharpened my focus on removing obstacles from the core task.",
    },
  ],
  nextProject: projects[1],
};
