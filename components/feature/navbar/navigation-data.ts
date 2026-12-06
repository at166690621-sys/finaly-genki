export const navigationGroups = [
  {
    label: "Explore Genki",
    links: [
      { label: "About Us", href: "/about-us" },
      { label: "Features", href: "/features" },
      { label: "Changelog", href: "https://github.com/rex-working/genki-apk/releases" },
    ],
  },
  {
    label: "Discover",
    links: [
      { label: "Food", href: "/food" },
      { label: "Community", href: "/community" },
      { label: "Contact Us", href: "/contact-us" },
    ],
  },
  {
    label: "Get started",
    links: [
      { label: "Sign in", href: "/auth" },
      { label: "Download", href: "/#download" },
      { label: "FAQ", href: "/faq" },
      { label: "Privacy Policy", href: "/privacy-policy" },
    ],
  },
] as const;
