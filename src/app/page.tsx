import Image from "next/image";

import { Radio } from "@/components/radio";
import artwork from "../../public/artwork.jpg";

export default function Home() {
  return (
    <>
      <main className="landing">
        <h1 className="logo">
          <span>Ultra</span>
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
        <p className="credit">Iris2000 — nouveau single</p>
      </main>
      <Radio src="/ultra-gauche.m4a" title="Ultra Gauche" artist="Iris2000" />
    </>
  );
}
