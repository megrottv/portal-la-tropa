"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { Section, Stream } from "@/lib/site";

const noop = () => () => {};
const todayText = () =>
  new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

export function TodayDate() {
  // En el servidor se muestra vacío; en el navegador, la fecha local del lector.
  const text = useSyncExternalStore(noop, todayText, () => "");
  return <span>{text ? text[0].toUpperCase() + text.slice(1) : "\u00a0"}</span>;
}

/* ── Reproductor en vivo ──
   Un solo <audio> compartido por todos los botones de la página, así nunca
   suenan dos transmisiones a la vez y todos los botones muestran el mismo estado. */
type PlayerState = { playing: boolean; url: string | null; label: string | null };
let state: PlayerState = { playing: false, url: null, label: null };
let audio: HTMLAudioElement | null = null;
const listeners = new Set<() => void>();
const emit = (s: Partial<PlayerState>) => {
  state = { ...state, ...s };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const serverState: PlayerState = { playing: false, url: null, label: null };

function play(stream: Stream) {
  if (!audio) {
    audio = new Audio();
    audio.preload = "none";
    audio.addEventListener("pause", () => emit({ playing: false }));
    audio.addEventListener("playing", () => emit({ playing: true }));
    audio.addEventListener("error", () => emit({ playing: false }));
  }
  if (audio.src !== stream.url) audio.src = stream.url;
  emit({ url: stream.url, label: stream.label, playing: true });
  audio.play().catch(() => emit({ playing: false }));
}
function pause() {
  if (audio) {
    audio.pause();
    // Cortar la conexión para no seguir descargando el streaming.
    audio.removeAttribute("src");
    audio.load();
  }
  emit({ playing: false });
}

export function LivePlayer({ streams, compact = false }: { streams: Stream[]; compact?: boolean }) {
  const s = useSyncExternalStore(subscribe, () => state, () => serverState);
  const [choice, setChoice] = useState(0);
  if (!streams.length) return null;
  const current = streams.find((x) => x.url === s.url) ?? streams[choice] ?? streams[0];
  const playingHere = s.playing && streams.some((x) => x.url === s.url);

  return (
    <div className={`flex items-center gap-3 ${compact ? "" : "rounded-lg bg-ink p-4 text-white"}`}>
      <button
        onClick={() => (playingHere ? pause() : play(current))}
        aria-label={playingHere ? "Pausar transmisión en vivo" : "Escuchar en vivo"}
        className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-white transition hover:bg-brand-dark"
      >
        {playingHere ? (
          <svg viewBox="0 0 24 24" className="size-5 fill-current"><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" className="ml-0.5 size-5 fill-current"><path d="M7 4l13 8-13 8z" /></svg>
        )}
      </button>
      <div className="min-w-0 leading-tight">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
          <span className={`inline-block size-2 rounded-full bg-brand ${playingHere ? "live-dot" : ""}`} /> En vivo
        </div>
        {streams.length > 1 ? (
          <select
            aria-label="Elegir transmisión"
            value={streams.indexOf(current)}
            onChange={(e) => {
              const i = Number(e.target.value);
              setChoice(i);
              if (playingHere) play(streams[i]);
            }}
            className={`max-w-48 truncate bg-transparent text-sm font-semibold focus:outline-none ${compact ? "text-ink" : "text-white [&>option]:text-ink"}`}
          >
            {streams.map((x, i) => (
              <option key={x.url} value={i}>{x.label}</option>
            ))}
          </select>
        ) : (
          <div className={`truncate text-sm font-semibold ${compact ? "text-ink" : ""}`}>{current.label}</div>
        )}
      </div>
    </div>
  );
}

export function MobileMenu({
  name,
  sections,
  streams,
}: {
  name: string;
  sections: Section[];
  streams: Stream[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Abrir menú"
        className="grid size-10 place-items-center rounded md:hidden"
      >
        <svg viewBox="0 0 24 24" className="size-6 stroke-current" fill="none" strokeWidth={2}>
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/50 md:hidden" onClick={() => setOpen(false)}>
          <nav className="h-full w-72 overflow-y-auto bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <span className="headline text-2xl font-black text-ink">{name}</span>
              <button onClick={() => setOpen(false)} aria-label="Cerrar menú" className="text-2xl">×</button>
            </div>
            <ul className="space-y-1">
              <li>
                <Link href="/" onClick={() => setOpen(false)} className="block rounded px-2 py-2 font-semibold hover:bg-soft">
                  Inicio
                </Link>
              </li>
              {sections.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/seccion/${s.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 rounded px-2 py-2 font-semibold hover:bg-soft"
                  >
                    <span className="size-2 rounded-full" style={{ background: s.color }} />
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
            {streams.length > 0 && (
              <div className="mt-6 border-t border-line pt-4">
                <LivePlayer streams={streams} compact />
              </div>
            )}
          </nav>
        </div>
      )}
    </>
  );
}

export function ShareButtons({ title }: { title: string }) {
  const share = (network: "x" | "facebook" | "whatsapp" | "copy") => {
    const url = window.location.href;
    const t = encodeURIComponent(title);
    const u = encodeURIComponent(url);
    const links = {
      x: `https://x.com/intent/post?text=${t}&url=${u}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      whatsapp: `https://wa.me/?text=${t}%20${u}`,
    };
    if (network === "copy") {
      navigator.clipboard?.writeText(url);
      return;
    }
    window.open(links[network], "_blank", "noopener,noreferrer");
  };
  const btn = "rounded-full border border-line px-3 py-1.5 text-xs font-semibold hover:border-ink";
  return (
    <div className="flex flex-wrap gap-2">
      <button className={btn} onClick={() => share("whatsapp")}>WhatsApp</button>
      <button className={btn} onClick={() => share("x")}>X</button>
      <button className={btn} onClick={() => share("facebook")}>Facebook</button>
      <button className={btn} onClick={() => share("copy")}>Copiar enlace</button>
    </div>
  );
}
