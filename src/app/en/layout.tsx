import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Header from "../../components/ui/header";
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
    default: "tomokiota.com | Travel & Photography by Tomoki Ota",
    template: "%s | tomokiota.com",
  },
  description:
    "The official website of Tomoki Ota, traveler and photographer. Photo galleries from Japan and around the world, travel blogs, and a shooting calendar.",
  keywords: [
    "photography",
    "travel",
    "photo gallery",
    "landscape photography",
    "Tomoki Ota",
    "Japan",
  ],
  openGraph: {
    type: "website",
    siteName: "tomokiota.com",
    locale: "en_US",
    alternateLocale: ["ja_JP"],
    url: "https://tomokiota.com/en",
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

export default function enLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${zenAntique.variable} antialiased`}
      >
        <AmplifyProvider locale="en">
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
