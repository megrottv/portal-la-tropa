import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { breaking } from "@/lib/news";
import { getPages, getSections, getSettings, type Settings } from "@/lib/settings";
import { LivePlayer, MobileMenu, TodayDate } from "./client";

export function Logo({ s, light = false }: { s: Settings; light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${s.name} – Inicio`}>
      <Image
        src={light ? s.logoLight : s.logo}
        alt={s.showName ? "" : s.name}
        width={56}
        height={56}
        className="size-11 object-contain md:size-14"
        priority
      />
      {s.showName && (
        <span className="flex flex-col leading-none">
          <span className={`headline text-2xl font-black md:text-3xl ${light ? "text-white" : "text-ink"}`}>{s.name}</span>
          {s.suffix && (
            <span className={`mt-1 text-[10px] font-bold uppercase tracking-[0.25em] ${light ? "text-gold" : "text-brand"}`}>
              {s.suffix}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}

/** Aplica los colores y el fondo elegidos en el panel (Configuración → Colores y fondo). */
export async function SiteShell({ children }: { children: ReactNode }) {
  const s = await getSettings();
  const style = {
    "--brand": s.colors.brand,
    "--brand-dark": s.colors.brandDark,
    "--ink": s.colors.ink,
    "--gold": s.colors.accent,
    backgroundColor: s.colors.background,
    ...(s.backgroundImage
      ? {
          backgroundImage: `url(${s.backgroundImage})`,
          backgroundSize: "cover",
          backgroundAttachment: "fixed",
          backgroundPosition: "center",
        }
      : {}),
  } as CSSProperties;
  return (
    <div className="flex min-h-screen flex-col" style={style}>
      <Header />
      <main className={`flex-1 ${s.backgroundImage ? "mx-auto w-full max-w-7xl bg-white shadow-xl" : ""}`}>{children}</main>
      <Footer />
    </div>
  );
}

async function BreakingTicker() {
  const items = await breaking();
  if (!items.length) return null;
  const loop = [...items, ...items];
  return (
    <div className="flex items-stretch overflow-hidden bg-brand text-white">
      <span className="z-10 flex shrink-0 items-center gap-2 bg-ink px-3 py-2 text-xs font-black uppercase tracking-wider text-gold">
        <span className="live-dot inline-block size-2 rounded-full bg-gold" />
        Último momento
      </span>
      <div className="relative flex-1 overflow-hidden">
        <div className="ticker-track flex w-max gap-10 whitespace-nowrap py-2 pl-6 text-sm font-semibold">
          {loop.map((a, i) => (
            <Link key={i} href={`/nota/${a.slug}`} className="hover:underline">
              {a.title}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export async function Header() {
  const [s, allSections] = await Promise.all([getSettings(), getSections()]);
  const menu = allSections.filter((x) => x.showInMenu);
  const streams = s.showPlayer ? s.streams : [];
  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="border-b border-line bg-soft text-xs text-muted">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5">
          <TodayDate />
          <div className="hidden items-center gap-4 sm:flex">
            {s.motto && <span className="font-semibold text-ink">{s.motto}</span>}
            {s.social.map((x) => (
              <a key={x.url} href={x.url} {...ext} className="hover:text-brand">{x.network}</a>
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-2">
          <MobileMenu name={s.name} sections={menu} streams={streams} />
          <Logo s={s} />
        </div>
        {streams.length > 0 && (
          <div className="hidden md:block">
            <LivePlayer streams={streams} compact />
          </div>
        )}
        <div className="flex items-center gap-2">
          {s.donateUrl && (
            <a
              href={s.donateUrl}
              {...ext}
              className="hidden rounded-full bg-gold px-4 py-2 text-xs font-bold uppercase tracking-wide text-ink hover:brightness-95 sm:inline-block"
            >
              Aportá
            </a>
          )}
          {s.advertiseUrl && (
            <a
              href={s.advertiseUrl}
              {...ext}
              className="rounded-full bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wide text-white hover:bg-brand"
            >
              Publicitá
            </a>
          )}
        </div>
      </div>
      <nav className="hidden border-y border-line md:block">
        <ul className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 text-sm font-bold uppercase tracking-wide">
          <li>
            <Link href="/" className="block border-b-2 border-transparent px-3 py-2.5 hover:border-brand hover:text-brand">
              Inicio
            </Link>
          </li>
          {menu.map((x) => (
            <li key={x.slug}>
              <Link
                href={`/seccion/${x.slug}`}
                className="block whitespace-nowrap border-b-2 border-transparent px-3 py-2.5 hover:border-brand hover:text-brand"
              >
                {x.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <BreakingTicker />
    </header>
  );
}

export async function Footer() {
  const [s, allSections, pages] = await Promise.all([getSettings(), getSections(), getPages()]);
  const menu = allSections.filter((x) => x.showInMenu);
  const footerPages = pages.filter((p) => p.showInFooter);
  const streams = s.showPlayer ? s.streams : [];
  return (
    <footer className="mt-16 bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo s={s} light />
          {s.slogan && <p className="mt-3 text-sm text-white/70">{s.slogan}</p>}
          {s.owner && <p className="mt-2 text-xs text-white/50">{s.owner}</p>}
          {streams.length > 0 && (
            <div className="mt-6">
              <LivePlayer streams={streams} />
            </div>
          )}
        </div>
        <div>
          <h3 className="mb-3 text-xs font-black uppercase tracking-widest text-white/50">Secciones</h3>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {menu.map((x) => (
              <li key={x.slug}>
                <Link href={`/seccion/${x.slug}`} className="hover:text-gold">{x.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-xs font-black uppercase tracking-widest text-white/50">El medio</h3>
          <ul className="space-y-2 text-sm">
            {footerPages.map((p) => (
              <li key={p.slug}>
                <Link href={`/${p.slug}`} className="hover:text-gold">{p.title}</Link>
              </li>
            ))}
            {s.advertiseUrl && (
              <li><a href={s.advertiseUrl} {...ext} className="hover:text-gold">Publicidad</a></li>
            )}
            {s.donateUrl && (
              <li><a href={s.donateUrl} {...ext} className="hover:text-gold">Aportá a la radio</a></li>
            )}
            {s.footerLinks.map((l) => (
              <li key={l.url}><a href={l.url} {...ext} className="hover:text-gold">{l.label}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-xs font-black uppercase tracking-widest text-white/50">Newsletter</h3>
          <p className="text-sm text-white/70">Recibí las noticias más importantes del día en tu correo.</p>
          <form className="mt-3 flex">
            <input
              type="email"
              placeholder="tu@email.com"
              className="w-full rounded-l bg-white/10 px-3 py-2 text-sm placeholder:text-white/40 focus:outline-none"
            />
            <button type="button" className="rounded-r bg-brand px-4 text-sm font-bold hover:bg-brand-dark">
              Enviar
            </button>
          </form>
          <div className="mt-6 flex flex-wrap gap-4 text-sm text-white/70">
            {s.social.map((x) => (
              <a key={x.url} href={x.url} {...ext} className="hover:text-white">{x.network}</a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        {s.motto && (
          <>
            <span className="font-semibold text-gold">{s.motto}</span>
            <br />
          </>
        )}
        © 2026 {s.name}. Todos los derechos reservados.
      </div>
    </footer>
  );
}
