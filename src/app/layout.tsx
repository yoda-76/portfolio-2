import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { SITE_URL, profile } from "@/data/profile";

const space = Space_Grotesk({ subsets: ["latin"], variable: "--font-space", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jbmono", display: "swap" });

const description =
  "Backend engineer building fintech products, trading systems and scalable infrastructure. Python, TypeScript, Go, Kafka. Based in Bengaluru.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${profile.name} — Backend Engineer`, template: `%s · ${profile.name}` },
  description,
  authors: [{ name: profile.name }],
  keywords: ["backend engineer", "fintech", "trading systems", "Python", "TypeScript", "Go", "Kafka", "Bengaluru"],
  openGraph: {
    type: "profile",
    siteName: profile.name,
    title: `${profile.name} — Backend Engineer`,
    description,
    url: "/",
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: `${profile.name} — Backend Engineer`, description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#0a0a0a", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${space.variable} ${inter.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="absolute -left-[999px] top-2 z-[100] bg-fg px-3 py-2 text-black focus:left-2">
          Skip to content
        </a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
