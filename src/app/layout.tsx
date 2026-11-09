import type { Metadata, Viewport } from "next";
import { allowIndexing, pageMetadata, site, siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  ...pageMetadata("/", site.title, site.description),
  metadataBase: siteUrl,
  applicationName: "Junming Zhao Portfolio",
  robots: { index: allowIndexing, follow: allowIndexing },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f5f5f2",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
