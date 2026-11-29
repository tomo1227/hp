import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { jsonLdStringify } from "@/lib/jsonLd";
import "../globals.css";
import NextTopLoader from "nextjs-toploader";
import { AmplifyProvider } from "@/components/features/amplifyProvider";
import Footer from "@/components/ui/footer";

const geistSans = localFont({
  src: "../fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "../fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1.0,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#151515" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://tomokiota.com"),
  title: {
    default: "tomokiota.com | 旅と写真 - Travel & Photography by Tomoki Ota",
    template: "%s | tomokiota.com",
  },
  description: "The Official Website of Tomoki Ota, Traveler and Photographer.",
  openGraph: {
    type: "website",
    siteName: "tomokiota.com",
    url: "https://tomokiota.com/",
  },
  twitter: {
    card: "summary_large_image",
  },
  creator: "Tomoki Ota",
  publisher: "Tomoki Ota",
  other: {
    "apple-mobile-web-app-title": "tomokiota",
  },
  alternates: {
    canonical: "https://tomokiota.com/",
  },
  verification: { google: "Nq9jZdnliPaRUzvK_XVDRCPfXGhXpUriTTdLAQ-0LnE" },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Tomoki Ota",
  alternateName: "太田 知樹",
  url: "https://tomokiota.com/",
  sameAs: [
    "https://www.instagram.com/tomokiota/",
    "https://www.youtube.com/@tomokiota",
    "https://github.com/tomo1227",
  ],
  jobTitle: "Traveler and Photographer",
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "tomokiota.com",
  alternateName: "Tomoki Ota - Travel & Photography",
  url: "https://tomokiota.com/",
  inLanguage: ["ja", "en"],
  author: { "@type": "Person", name: "Tomoki Ota" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <head>
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is sanitized (no `<`) and built from trusted content
          dangerouslySetInnerHTML={{ __html: jsonLdStringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is sanitized (no `<`) and built from trusted content
          dangerouslySetInnerHTML={{ __html: jsonLdStringify(personJsonLd) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AmplifyProvider locale="ja">
          <NextTopLoader />
          <div id="body-container">
            {children}
            <Footer />
          </div>
        </AmplifyProvider>
      </body>
    </html>
  );
}
