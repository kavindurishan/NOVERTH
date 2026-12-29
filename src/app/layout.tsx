import type { Metadata } from "next";
import {
  Space_Grotesk,
  Montserrat,
  Inter,
  IBM_Plex_Mono,
  Cormorant_Garamond,
} from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import { WishlistProvider } from "@/components/WishlistContext";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { IntroSplash } from "@/components/IntroSplash";
import { NavigationProgress } from "@/components/NavigationProgress";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "NOVERTH — Contemporary Streetwear & Lifestyle Clothing Sri Lanka",
    template: "%s | NOVERTH",
  },
  description:
    "Discover NOVERTH, a Sri Lankan contemporary streetwear house inspired by ambition, individuality, and personal evolution. Explore the Seven Chapters and wear your journey.",
  icons: {
    icon: "/images/brand/icon-noverth-black.jpg",
    shortcut: "/images/brand/icon-noverth-black.jpg",
    apple: "/images/brand/icon-noverth-black.jpg",
  },
  openGraph: {
    title: "NOVERTH — Contemporary Streetwear & Lifestyle Clothing Sri Lanka",
    description:
      "BE YOUR OWN STANDARD. Seven Chapters. One Journey. Your Legacy. Discover NOVERTH in Sri Lanka.",
    siteName: "NOVERTH",
    locale: "en_LK",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NOVERTH — BE YOUR OWN STANDARD.",
    description: "Seven Chapters. One Journey. Your Legacy.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${spaceGrotesk.variable} ${montserrat.variable} ${inter.variable} ${ibmPlexMono.variable} ${cormorant.variable}`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#111111]">
        <WishlistProvider>
          <CartProvider>
            <NavigationProgress />
            <IntroSplash />
            <Navbar />
            <CartDrawer />
            <main className="flex-1">{children}</main>
            <Footer />
          </CartProvider>
        </WishlistProvider>
      </body>
    </html>
  );
}
