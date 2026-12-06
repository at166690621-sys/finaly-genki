import type { Metadata } from "next";
import type { ReactElement } from "react";
import { helveticaNowDisplay, helveticaNowText } from "../constants/font";
import { siteUrl } from "../lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Genki",
  title: "Genki — Small habits. Good days.",
  description:
    "Your daily health companion. Track meals, movement, and hydration in one calm place, and find your everyday balance with Genki.",
  icons: {
    icon: { url: "/favicon.ico", sizes: "64x64", type: "image/x-icon" },
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): ReactElement {
  return (
    <html lang="en">
      <body className={`${helveticaNowText.variable} ${helveticaNowDisplay.variable}`}>
        {children}
      </body>
    </html>
  );
}
