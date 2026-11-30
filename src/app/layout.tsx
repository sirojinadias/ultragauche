import type { Metadata, Viewport } from "next";
import { Anton } from "next/font/google";
import "./globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ultragauche.lol"),
  title: "Iris2000 — Ultra Gauche",
  description: "Ultra Gauche, le nouveau single d'Iris2000. Pre-save, boutique, et la radio Iris2000 : Ultra Gauche et Sortie d'Usine.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Iris2000 — Ultra Gauche",
    description: "Le nouveau single d'Iris2000.",
    type: "music.song",
    url: "/",
    siteName: "Iris2000",
    locale: "fr_FR",
    images: [{ url: "/artwork.jpg", width: 1080, height: 1350, alt: "Pochette d'Ultra Gauche" }],
  },
  twitter: { card: "summary_large_image", images: ["/artwork.jpg"] },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={anton.variable}>
      <body>{children}</body>
    </html>
  );
}
