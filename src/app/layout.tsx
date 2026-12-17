import type { Metadata } from "next";
import "./globals.css";
import { heroEnteredScript } from "@/lib/heroEntrance";

const title = "Lu Zhang — Senior Product Designer, London";
const description =
  "Senior Product Designer in London who ships code. AI-powered search and design systems at Signal AI; previously Springer Nature.";

export const metadata: Metadata = {
  // Link previews need absolute image addresses. The favicon and preview image
  // themselves are the icon.svg and opengraph-image.png files beside this one.
  metadataBase: new URL("https://zhanglux.github.io"),
  title,
  description,
  openGraph: {
    type: "website",
    siteName: "Lu Zhang",
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // The script below may add a class to <html> before React loads.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: heroEnteredScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=JetBrains+Mono:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        {/* The first stop for keyboard users: jumps past the page's links to its content. */}
        <a
          href="#main"
          className="sr-only rounded-control bg-foreground px-3 py-2 font-mono text-sm font-medium text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:outline-2 focus:outline-offset-2 focus:outline-primary"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
