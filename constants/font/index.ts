import localFont from "next/font/local";

export const helveticaNowText = localFont({
  src: "./native/HelveticaNowText.otf",
  variable: "--font-helvetica-now-text",
  weight: "400",
  style: "normal",
  display: "swap",
});

export const helveticaNowDisplay = localFont({
  src: "./native/HelveticaNowDisplayMedium.otf",
  variable: "--font-helvetica-now-display",
  weight: "500",
  style: "normal",
  display: "swap",
});
