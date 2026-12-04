import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import NextTopLoader from "nextjs-toploader";
import Header from "@/components/ui/header";
import "../globals.css";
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
const zenAntique = localFont({
  src: "../fonts/ZenAntiqueSoft-Regular.woff",
  variable: "--font-zen-antique",
  weight: "400",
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
    default: "tomokiota.com | 旅と写真 - 旅行者・写真家 太田智暉の公式サイト",
    template: "%s | tomokiota.com",
  },
  description:
    "旅行者・写真家 太田智暉（Tomoki Ota）の公式サイト。日本全国と世界の旅の写真ギャラリー、撮影記録ブログ、カレンダーを公開しています。",
  keywords: [
    "写真",
    "旅行",
    "ギャラリー",
    "風景写真",
    "太田智暉",
    "Tomoki Ota",
    "photography",
  ],
  openGraph: {
    type: "website",
    siteName: "tomokiota.com",
    locale: "ja_JP",
    alternateLocale: ["en_US"],
    url: "https://tomokiota.com/ja",
  },
  twitter: {
    card: "summary_large_image",
  },
  creator: "Tomoki Ota",
  publisher: "Tomoki Ota",
  other: {
    "apple-mobile-web-app-title": "tomokiota",
  },
};

export default function jaLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${zenAntique.variable} antialiased`}
      >
        <AmplifyProvider locale="ja">
          <NextTopLoader />
          <div id="body-container">
            <Header />
            <div id="main-contents">
              <main>{children}</main>
            </div>
            <Footer />
          </div>
        </AmplifyProvider>
      </body>
    </html>
  );
}
