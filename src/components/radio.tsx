"use client";

import { useEffect, useRef, useState } from "react";

const OFF_KEY = "ug-radio-off";
const DEFAULT_VOLUME = 70;
/** Events that let a page start sound (HTML user activation). */
const ACTIVATION_EVENTS = ["pointerdown", "pointerup", "touchend", "keydown"] as const;
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds) % 60).padStart(2, "0")}`;

/** Drawn transport icons: the ▶ characters turn into emoji on phones. */
function Icon({ d }: { d: string }) {
  return (
    <svg className="radio-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={d} fill="currentColor" />
    </svg>
  );
}

/** One fixed radio strip at the bottom of the page, looping the single. Starts on its own unless paused earlier in the session. */
export function Radio({ src, title, artist }: { src: string; title: string; artist: string }) {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [message, setMessage] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLElement>(null);
  const marquee = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);

  // Each repeat spans the whole title area, so the text crosses the full strip.
  useEffect(() => {
    const box = marquee.current, strip = scroll.current;
    if (!box || !strip) return;
    const observer = new ResizeObserver(() => strip.style.setProperty("--radio-marquee-width", `${box.clientWidth}px`));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // Autostart. Browsers refuse sound before any interaction, so when play() is refused it is retried
  // on the visitor's first click, tap or key press outside the radio (its own buttons handle themselves).
  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    el.volume = DEFAULT_VOLUME / 100;
    try {
      if (sessionStorage.getItem(OFF_KEY) === "1") return;
    } catch {}
    const stop = () => ACTIVATION_EVENTS.forEach((type) => window.removeEventListener(type, unlock, true));
    const unlock = (event: Event) => {
      if (root.current?.contains(event.target as Node)) return;
      if (!el.paused) return stop();
      el.play().then(stop, () => {});
    };
    el.play().catch(() => ACTIVATION_EVENTS.forEach((type) => window.addEventListener(type, unlock, true)));
    return stop;
  }, []);

  async function toggle() {
    const el = audio.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      try { sessionStorage.setItem(OFF_KEY, "1"); } catch {}
      return;
    }
    try { sessionStorage.removeItem(OFF_KEY); } catch {}
    try {
      await el.play();
      setMessage(null);
    } catch {
      setMessage("Lecture indisponible. Appuie sur lecture pour réessayer.");
    }
  }

  const text = message ?? `${artist} — ${title} — nouveau single`;

  return (
    <aside ref={root} className="radio" aria-label={`Radio ${artist}`} data-playing={playing}>
      <span className="radio-label">Radio</span>
      <button
        className="radio-play"
        type="button"
        aria-label={playing ? "Mettre en pause" : "Écouter"}
        aria-pressed={playing}
        onClick={toggle}
      >
        {playing ? <Icon d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" /> : <Icon d="M4 2l10 6-10 6z" />}
      </button>
      <div className="radio-marquee" ref={marquee}>
        <div className="radio-scroll" ref={scroll} aria-hidden="true">
          <span>{text}</span>
          <span>{text}</span>
        </div>
      </div>
      <p className="radio-sr" role="status">{text}</p>
      <output className="radio-time" aria-label="Temps de lecture">
        {clock(time)}{duration ? ` / ${clock(duration)}` : ""}
      </output>
      <div className="radio-volume">
        <label htmlFor="radio-volume">Volume</label>
        <input
          id="radio-volume"
          type="range"
          min={0}
          max={100}
          value={volume}
          aria-valuetext={`${volume}%`}
          onChange={(event) => {
            const value = Number(event.target.value);
            setVolume(value);
            if (audio.current) {
              audio.current.volume = value / 100;
              audio.current.muted = false;
            }
          }}
        />
      </div>
      <audio
        ref={audio}
        src={src}
        preload="auto"
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime || 0)}
        onError={() => setMessage("Morceau indisponible pour le moment.")}
      />
    </aside>
  );
}
