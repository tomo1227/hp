import type { Metadata, Viewport } from "next";
import { Zen_Kaku_Gothic_New } from "next/font/google";
import localFont from "next/font/local";
import { AmplifyProvider } from "@/components/features/amplifyProvider";
import { DeparturesProviders } from "@/components/ui/departures/DeparturesProviders";
import Header from "../../components/ui/header";
import "../globals.css";
import NextTopLoader from "nextjs-toploader";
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
const zenKakuGothicNew = Zen_Kaku_Gothic_New({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-zen-gothic",
  display: "swap",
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
};
export default function enLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${zenAntique.variable} ${zenKakuGothicNew.variable} antialiased`}
    >
      <body>
        <AmplifyProvider locale="en">
          <DeparturesProviders />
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
