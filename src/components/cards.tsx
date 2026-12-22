import Image from "next/image";
import Link from "next/link";
import { type Article, formatTime, mostRead } from "@/lib/news";
import { getSection } from "@/lib/site";

export function Kicker({ section, light = false }: { section: string; light?: boolean }) {
  const s = getSection(section);
  if (!s) return null;
  return (
    <Link
      href={`/seccion/${s.slug}`}
      className={`text-[11px] font-black uppercase tracking-widest hover:underline ${light ? "text-white" : ""}`}
      style={light ? undefined : { color: s.color }}
    >
      {s.name}
    </Link>
  );
}

function Thumb({ a, sizes, priority = false, ratio = "aspect-video" }: { a: Article; sizes: string; priority?: boolean; ratio?: string }) {
  return (
    <Link href={`/nota/${a.slug}`} className={`relative block overflow-hidden bg-soft ${ratio}`}>
      <Image
        src={a.image}
        alt={a.imageAlt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition duration-500 hover:scale-105"
      />
      {a.video && (
        <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded bg-black/75 px-2 py-1 text-[11px] font-bold uppercase text-white">
          <svg viewBox="0 0 24 24" className="size-3 fill-current"><path d="M7 4l13 8-13 8z" /></svg>
          Video
        </span>
      )}
    </Link>
  );
}

/** Nota principal de portada: imagen grande con título superpuesto. */
export function HeroCard({ a }: { a: Article }) {
  return (
    <article className="group relative overflow-hidden rounded-lg">
      <Thumb a={a} sizes="(min-width: 1024px) 66vw, 100vw" priority ratio="aspect-[16/10]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 md:p-8">
        <div className="pointer-events-auto">
          {a.breaking && (
            <span className="mr-2 rounded bg-brand px-2 py-0.5 text-[11px] font-black uppercase text-white">Urgente</span>
          )}
          <Kicker section={a.section} light />
        </div>
        <h2 className="headline pointer-events-auto mt-2 text-2xl font-extrabold leading-tight text-white md:text-4xl">
          <Link href={`/nota/${a.slug}`} className="hover:underline">{a.title}</Link>
        </h2>
        <p className="mt-2 hidden max-w-2xl text-white/85 md:block">{a.summary}</p>
      </div>
    </article>
  );
}

/** Tarjeta vertical estándar. */
export function Card({ a, showSummary = false, big = false }: { a: Article; showSummary?: boolean; big?: boolean }) {
  return (
    <article className="flex flex-col gap-2">
      <Thumb a={a} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
      <Kicker section={a.section} />
      <h3 className={`headline font-bold leading-snug ${big ? "text-2xl" : "text-lg"}`}>
        <Link href={`/nota/${a.slug}`} className="link-title">{a.title}</Link>
      </h3>
      {showSummary && <p className="text-sm text-muted">{a.summary}</p>}
    </article>
  );
}

/** Tarjeta horizontal compacta (imagen chica a la izquierda). */
export function RowCard({ a }: { a: Article }) {
  return (
    <article className="grid grid-cols-[120px_1fr] gap-3 sm:grid-cols-[160px_1fr]">
      <Thumb a={a} sizes="160px" />
      <div>
        <Kicker section={a.section} />
        <h3 className="headline mt-1 font-bold leading-snug">
          <Link href={`/nota/${a.slug}`} className="link-title">{a.title}</Link>
        </h3>
        <time className="mt-1 block text-xs text-muted">{formatTime(a.publishedAt)} hs</time>
      </div>
    </article>
  );
}

export function SectionTitle({ title, href, color = "var(--brand)" }: { title: string; href?: string; color?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between border-b-2 border-ink pb-2">
      <h2 className="flex items-center gap-2 text-xl font-black uppercase tracking-tight text-ink">
        <span className="inline-block h-5 w-1.5" style={{ background: color }} />
        {title}
      </h2>
      {href && (
        <Link href={href} className="text-xs font-bold uppercase tracking-wide text-muted hover:text-brand">
          Ver más →
        </Link>
      )}
    </div>
  );
}

export async function MostRead({ n = 5 }: { n?: number }) {
  const list = await mostRead(n);
  return (
    <section>
      <SectionTitle title="Lo más leído" />
      <ol className="space-y-4">
        {list.map((a, i) => (
          <li key={a.slug} className="flex gap-3 border-b border-line pb-4 last:border-0">
            <span className="headline w-8 shrink-0 text-4xl font-black leading-none text-brand">{i + 1}</span>
            <div>
              <Kicker section={a.section} />
              <h3 className="headline font-bold leading-snug">
                <Link href={`/nota/${a.slug}`} className="link-title">{a.title}</Link>
              </h3>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function AdSlot({ label = "Publicidad", className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`grid place-items-center border border-dashed border-line bg-soft text-[11px] uppercase tracking-widest text-muted ${className}`}>
      {label}
    </div>
  );
}
