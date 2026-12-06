import type { Metadata } from "next";

export const siteUrl = "https://www.genkifit.online";

export const publicPages = {
  "/": {
    title: "Genki — Track Meals, Movement & Hydration",
    description: "Track meals, movement, and hydration with Genki. Build healthy daily habits and download the Android APK to get started.",
  },
  "/features": {
    title: "Hydration, Movement & Nutrition Features | Genki",
    description: "Explore Genki's water tracking, movement goals, meal logging, and daily progress features. See how the Android app supports your healthy habits.",
  },
  "/about-us": {
    title: "About Genki — Small Habits, Good Days",
    description: "Meet Genki, your daily companion for nutrition, hydration, and movement. Learn about our approach to small habits and everyday progress.",
  },
  "/food": {
    title: "Food & Nutrition Tracking | Genki",
    description: "Explore Genki's food details, from macronutrients and vitamins to fatty acids. Get a clearer view of your everyday nutrition.",
  },
  "/community": {
    title: "Huster Iteration Community | Genki",
    description: "Join Huster Iteration, a community of developers and people in IT who build, learn, and find opportunities together.",
  },
  "/contact-us": {
    title: "Contact Genki — Support & MCP Access",
    description: "Contact Genki for app support, feedback, collaboration, or access to the MCP server. Find the right way to reach our team.",
  },
  "/faq": {
    title: "Genki FAQ — Downloads, Tracking & Accounts",
    description: "Find answers about downloading the Genki Android APK, tracking hydration, movement and nutrition, and managing your account.",
  },
  "/privacy-policy": {
    title: "Privacy Policy | Genki",
    description: "Learn how Genki handles account data, activity syncing, Health Connect permissions, group sharing, analytics, and privacy controls.",
  },
  "/changelog": {
    title: "Changelog — App Updates & Improvements | Genki",
    description: "Explore Genki's app updates, feature improvements, and fixes for your daily hydration, movement, and nutrition tracking.",
  },
} as const;

export function pageMetadata(path: keyof typeof publicPages): Metadata {
  const { title, description } = publicPages[path];
  const image = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: "Genki — Track meals, movement, and hydration. Small habits. Good days.",
  };

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "Genki",
      url: path,
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
