"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { sections, site } from "@/lib/site";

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

export function LivePlayer({ compact = false }: { compact?: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const hasStream = Boolean(site.liveStreamUrl);

  const toggle = () => {
    const el = audio.current;
    if (!el || !hasStream) {
      alert("Configurá la URL del streaming en src/lib/site.ts (liveStreamUrl).");
      return;
    }
    if (playing) {
      el.pause();
    } else {
      el.play().catch(() => setPlaying(false));
    }
    setPlaying(!playing);
  };

  return (
    <div className={`flex items-center gap-3 ${compact ? "" : "rounded-lg bg-ink p-4 text-white"}`}>
      <button
        onClick={toggle}
        aria-label={playing ? "Pausar transmisión en vivo" : "Escuchar en vivo"}
        className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-white transition hover:bg-brand-dark"
      >
        {playing ? (
          <svg viewBox="0 0 24 24" className="size-5 fill-current"><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" className="ml-0.5 size-5 fill-current"><path d="M7 4l13 8-13 8z" /></svg>
        )}
      </button>
      <div className="leading-tight">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
          <span className="live-dot inline-block size-2 rounded-full bg-brand" /> En vivo
        </div>
        <div className={`text-sm font-semibold ${compact ? "text-ink" : ""}`}>{site.liveLabel}</div>
      </div>
      {hasStream && <audio ref={audio} src={site.liveStreamUrl} preload="none" />}
    </div>
  );
}

export function MobileMenu() {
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
          <nav
            className="h-full w-72 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="headline text-2xl font-black text-ink">
                {site.name}
              </span>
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
            <div className="mt-6 border-t border-line pt-4">
              <LivePlayer compact />
            </div>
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
