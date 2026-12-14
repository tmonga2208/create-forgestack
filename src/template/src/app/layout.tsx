import type { Metadata, Viewport } from "next";
import { Anton } from "next/font/google";
import type { ReactNode } from "react";

import "./globals.css";
import { SetupNotice } from "../components/setup-notice";
import { ImageProvider } from "../context/imagekitContext";
import { ThemeProvider } from "../context/theme-context";
import { UserProvider } from "../context/usercontext";
import { siteUrl } from "../lib/env";
import { site } from "../lib/site";

const antonFont = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.name,
    description: site.description,
    url: "/",
    images: [{ url: "/logo.png", alt: site.name }],
  },
  twitter: { card: "summary", title: site.name, description: site.description, images: ["/logo.png"] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${antonFont.variable} antialiased`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:ring-2 focus:ring-ring"
        >
          Skip to content
        </a>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <UserProvider>
            <ImageProvider>
              <SetupNotice />
              {children}
            </ImageProvider>
          </UserProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
