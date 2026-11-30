"use client";

import { useEffect, useRef, useState } from "react";

export type Track = { src: string; title: string; note?: string };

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

/**
 * One fixed radio strip at the bottom of the page. Plays the tracks in order (the first one is the new single)
 * and loops the playlist. Starts on its own unless paused earlier in the session.
 */
export function Radio({ tracks, artist }: { tracks: Track[]; artist: string }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [message, setMessage] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLElement>(null);
  const marquee = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const keepPlaying = useRef(false);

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

  // Changing track keeps playing if the radio was playing.
  useEffect(() => {
    const el = audio.current;
    if (!el || !keepPlaying.current) return;
    keepPlaying.current = false;
    el.play().catch(() => {});
  }, [index]);

  function change(step: number, autoplay = playing) {
    keepPlaying.current = autoplay;
    setMessage(null);
    setTime(0);
    setDuration(0);
    setIndex((i) => (i + step + tracks.length) % tracks.length);
  }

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

  const current = tracks[index];
  const text = message ?? [artist, current.title, current.note].filter(Boolean).join(" — ");
  const several = tracks.length > 1;

  return (
    <aside ref={root} className="radio" aria-label={`Radio ${artist}`} data-playing={playing}>
      <span className="radio-label">Radio</span>
      <span className="radio-number" aria-hidden="true">{index + 1}</span>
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
      {several && (
        <>
          <button className="radio-skip" type="button" aria-label="Morceau précédent" onClick={() => change(-1)}>
            <Icon d="M8 3v10L1 8zM15 3v10L8 8z" />
          </button>
          <button className="radio-skip" type="button" aria-label="Morceau suivant" onClick={() => change(1)}>
            <Icon d="M1 3v10l7-5zM8 3v10l7-5z" />
          </button>
        </>
      )}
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
        src={current.src}
        preload="auto"
        loop={!several}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime || 0)}
        onEnded={() => change(1, true)}
        onError={() => setMessage("Morceau indisponible pour le moment.")}
      />
    </aside>
  );
}
