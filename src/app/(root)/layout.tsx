import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "../globals.css";
import NextTopLoader from "nextjs-toploader";
import { AmplifyProvider } from "@/components/features/amplifyProvider";
import { DeparturesProviders } from "@/components/ui/departures/DeparturesProviders";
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
    { media: "(prefers-color-scheme: dark)", color: "#101820" },
    { media: "(prefers-color-scheme: light)", color: "#f6f4ee" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://tomokiota.com"),
  title: "tomokiota.com",
  description: "The Official Website of Tomoki Ota, Traveler and Photographer.",
  twitter: {
    card: "summary_large_image",
  },
  creator: "Tomoki Ota",
  other: {
    "apple-mobile-web-app-title": "tomokiota",
  },
  alternates: {
    canonical: "https://tomokiota.com/",
  },
  verification: { google: "Nq9jZdnliPaRUzvK_XVDRCPfXGhXpUriTTdLAQ-0LnE" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} ${zenAntique.variable} antialiased`}
    >
      <body>
        <AmplifyProvider locale="ja">
          <DeparturesProviders />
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
