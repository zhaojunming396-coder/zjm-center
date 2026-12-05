import type { SynthPreset } from "@/lib/audio-engine";

export type Track = {
  no: string;
  title: string;
  artist: string;
  cover: string;
  /** Display length in seconds (real length is read from the audio file once metadata loads). */
  length: number;
  /** Real recording in /public/audio — preferred when provided. */
  src?: string;
  /** Optional generative fallback when no audio file is present. */
  synth?: SynthPreset;
};

export const playlist: Track[] = [
  {
    no: "01",
    title: "Darling, I",
    artist: "Tyler, The Creator",
    cover: "/images/signal/01-darling-i.webp",
    length: 254,
    src: "/audio/01-darling-i.mp3",
  },
  {
    no: "02",
    title: "So Good",
    artist: "Jhené Aiko / Kendrick Lamar",
    cover: "/images/signal/02-so-good.webp",
    length: 237,
    src: "/audio/02-so-good.mp3",
  },
  {
    no: "03",
    title: "Good Life",
    artist: "Kanye West / T-Pain",
    cover: "/images/signal/03-good-life.webp",
    length: 207,
    src: "/audio/03-good-life.mp3",
  },
  {
    no: "04",
    title: "Passionfruit",
    artist: "Drake",
    cover: "/images/signal/04-passionfruit.webp",
    length: 299,
    src: "/audio/04-passionfruit.mp3",
  },
  {
    no: "05",
    title: "Is There Someone Else?",
    artist: "The Weeknd",
    cover: "/images/signal/05-is-there-someone-else.webp",
    length: 199,
    src: "/audio/05-is-there-someone-else.mp3",
  },
  {
    no: "06",
    title: "Free Fall",
    artist: "Tems / J. Cole",
    cover: "/images/signal/06-free-fall.webp",
    length: 192,
    src: "/audio/06-free-fall.mp3",
  },
];

export function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
