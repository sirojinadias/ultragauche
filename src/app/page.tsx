import Image from "next/image";

import { Radio, type Track } from "@/components/radio";
import artwork from "../../public/artwork.jpg";

const BUTTONS = [
  ["Pre-save", "https://wiseband.lnk.to/Iris2000-Ultra-Gauche"],
  ["Boutique", "https://8vbk21-wa.myshopify.com"],
] as const;
const TRACKS: Track[] = [
  { src: "/ultra-gauche.m4a", title: "Ultra Gauche", note: "nouveau single" },
  { src: "/sortie-d-usine.m4a", title: "Sortie d'Usine" },
];
const LINKS = [
  ["Instagram", "https://www.instagram.com/iris2000_music/"],
  ["TikTok", "https://www.tiktok.com/@iris2000music"],
  ["YouTube", "https://www.youtube.com/@iris2000music"],
] as const;

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "MusicRecording",
  name: "Ultra Gauche",
  url: "https://ultragauche.lol",
  image: "https://ultragauche.lol/artwork.jpg",
  byArtist: {
    "@type": "MusicGroup",
    name: "Iris2000",
    sameAs: LINKS.map(([, href]) => href),
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
      />
      <main className="landing">
        <h1 className="logo">
          <span>Ultra</span>{" "}
          <span>Gauche</span>
        </h1>
        <div className="artwork">
          <Image
            src={artwork}
            alt="Pochette du single Ultra Gauche d'Iris2000"
            priority
            sizes="(max-width: 900px) 86vw, 42vw"
            placeholder="blur"
          />
        </div>
        <div className="infos">
          <p className="credit">Iris2000 — nouveau single</p>
          <div className="boutons">
            {BUTTONS.map(([label, href]) => (
              <a key={href} className="bouton" href={href} target="_blank" rel="noopener">
                {label}
              </a>
            ))}
          </div>
          <nav className="liens" aria-label="Liens Iris2000">
            {LINKS.map(([label, href]) => (
              <a key={href} href={href} target="_blank" rel="noopener">
                {label}
              </a>
            ))}
          </nav>
        </div>
      </main>
      <Radio tracks={TRACKS} artist="Iris2000" />
    </>
  );
}
