import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://neoflow-dashboard.web.app"),
  title: "NeoFlow - Personal Life Operating System",
  description:
    "A futuristic personal productivity dashboard for life organization, time control, financial awareness, and goal visualization.",
  keywords: [
    "NeoFlow",
    "Life OS",
    "Productivity Dashboard",
    "Goal Tracker",
    "NEXA AI",
    "Financial Vault",
    "Habit Tracker",
    "Task Manager",
  ],
  authors: [{ name: "NeoFlow Team" }],
  creator: "NeoFlow",
  openGraph: {
    title: "NeoFlow - Personal Life Operating System",
    description:
      "Track goals, master habits, optimize finances, and execute daily with NEXA AI.",
    url: "https://neoflow-dashboard.web.app",
    siteName: "NeoFlow",
    images: [
      {
        url: "/icon.png",
        width: 512,
        height: 512,
        alt: "NeoFlow Logo",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NeoFlow - Personal Life Operating System",
    description:
      "Track goals, master habits, optimize finances, and execute daily with NEXA AI.",
    images: ["/icon.png"],
  },
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B1220",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/icon.png" sizes="any" />
        <link rel="apple-touch-icon" href="/icon.png" />
      </head>
      <body
        className={`${inter.variable} ${geistMono.variable} font-sans antialiased bg-background`}
      >
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
