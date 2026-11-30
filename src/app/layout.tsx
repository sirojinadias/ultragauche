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
  description: "Ultra Gauche, le nouveau single d'Iris2000.",
  openGraph: {
    title: "Iris2000 — Ultra Gauche",
    description: "Le nouveau single d'Iris2000.",
    images: [{ url: "/artwork.jpg", width: 1080, height: 1350 }],
  },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={anton.variable}>
      <body>{children}</body>
    </html>
  );
}
