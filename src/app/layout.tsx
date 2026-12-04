import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rediffusion Revived 丽的呼声",
  description:
    "Singapore's 1949–2012 Rediffusion box, revived as an AI radio that speaks dialect to Ah Ma: news, stories and family messages, plus a one-button daily check-in.",
  manifest: "/manifest.webmanifest",
  // iOS home-screen tile ignores the manifest icon; it uses apple-touch-icon.
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "Rediffusion",
    statusBarStyle: "black-translucent",
  },
};

export const viewport = {
  themeColor: "#6b3a1c",
  viewportFit: "cover" as const,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
