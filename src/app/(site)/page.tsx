import Image from "next/image";
import Link from "next/link";
import { AdSlot, Card, HeroCard, Kicker, MostRead, RowCard, SectionTitle } from "@/components/cards";
import { LivePlayer } from "@/components/client";
import { bySection, formatTime, frontPage, latest, opinions, videos } from "@/lib/news";
import { getSections, getSettings } from "@/lib/settings";

export default async function Home() {
  const [settings, allSections] = await Promise.all([getSettings(), getSections()]);
  const sections = allSections.filter((s) => s.showOnHome);
  const streams = settings.showPlayer ? settings.streams : [];
  const [top, flash, vids, ops, bySec] = await Promise.all([
    frontPage(7),
    latest(8),
    videos(),
    opinions(),
    Promise.all(sections.map((s) => bySection(s.slug, 4))),
  ]);
  const [hero, ...rest] = top;
  const secondary = rest.slice(0, 2);

  if (!hero) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="headline text-3xl font-black text-ink">Todavía no hay notas publicadas</h1>
        <p className="mt-3 text-muted">Entrá al panel de redacción en <Link href="/studio" className="font-bold text-brand">/studio</Link> y publicá la primera.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <AdSlot className="mb-6 h-24" label="Publicidad 970 × 90" />

      {/* Portada */}
      <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <HeroCard a={hero} />
          <div className="grid gap-6 sm:grid-cols-2">
            {secondary.map((a) => (
              <Card key={a.slug} a={a} showSummary />
            ))}
          </div>
        </div>

        <aside className="space-y-6">
          {streams.length > 0 && <LivePlayer streams={streams} />}
          <div>
            <SectionTitle title="Al instante" />
            <ul className="relative space-y-4 border-l-2 border-line pl-4">
              {flash.map((a) => (
                <li key={a.slug} className="relative">
                  <span className="absolute -left-[23px] top-1 size-3 rounded-full border-2 border-white bg-brand" />
                  <time className="text-xs font-bold text-brand">{formatTime(a.publishedAt)}</time>
                  <h3 className="text-sm font-semibold leading-snug">
                    <Link href={`/nota/${a.slug}`} className="link-title">{a.title}</Link>
                  </h3>
                </li>
              ))}
            </ul>
          </div>
          <AdSlot className="h-64" label="Publicidad 300 × 250" />
        </aside>
      </section>

      {/* Más noticias + lo más leído */}
      {rest.length > 2 && (
      <section className="mt-12 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div>
          <SectionTitle title="Más noticias" />
          <div className="grid gap-6 sm:grid-cols-2">
            {rest.slice(2, 6).map((a) => (
              <Card key={a.slug} a={a} />
            ))}
          </div>
        </div>
        <MostRead />
      </section>
      )}

      {/* Videos */}
      {vids.length > 0 && (
      <section className="-mx-4 mt-12 bg-ink px-4 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="mb-5 flex items-end justify-between border-b-2 border-white/30 pb-2">
            <h2 className="flex items-center gap-2 text-xl font-black uppercase">
              <span className="inline-block h-5 w-1.5 bg-brand" /> Videos
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {vids.map((a) => (
              <article key={a.slug}>
                <Link href={`/nota/${a.slug}`} className="group relative block aspect-video overflow-hidden rounded">
                  <Image src={a.image} alt={a.imageAlt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover opacity-85 transition group-hover:scale-105 group-hover:opacity-100" />
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid size-12 place-items-center rounded-full bg-brand/90">
                      <svg viewBox="0 0 24 24" className="ml-0.5 size-5 fill-white"><path d="M7 4l13 8-13 8z" /></svg>
                    </span>
                  </span>
                </Link>
                <div className="mt-2"><Kicker a={a} light /></div>
                <h3 className="headline mt-1 font-bold leading-snug">
                  <Link href={`/nota/${a.slug}`} className="hover:underline">{a.title}</Link>
                </h3>
              </article>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Opinión */}
      {ops.length > 0 && (
      <section className="mt-12">
        <SectionTitle title="Opinión" />
        <div className="grid gap-6 md:grid-cols-3">
          {ops.map((a) => (
            <article key={a.slug} className="flex gap-4 rounded-lg bg-soft p-5">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-full">
                <Image src={a.authorPhoto ?? "/placeholder.svg"} alt={a.author} fill sizes="64px" className="object-cover grayscale" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-brand">{a.author}</p>
                <h3 className="headline mt-1 text-lg font-bold italic leading-snug">
                  <Link href={`/nota/${a.slug}`} className="link-title">“{a.title}”</Link>
                </h3>
              </div>
            </article>
          ))}
        </div>
      </section>
      )}

      <AdSlot className="my-12 h-24" label="Publicidad 970 × 90" />

      {/* Bloques por sección */}
      <div className="space-y-12">
        {sections.map((s, i) => {
          const list = bySec[i];
          if (list.length === 0) return null;
          const [first, ...others] = list;
          return (
            <section key={s.slug}>
              <SectionTitle title={s.name} href={`/seccion/${s.slug}`} color={s.color} />
              <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
                <Card a={first} showSummary big />
                <div className="space-y-5">
                  {others.map((a) => (
                    <RowCard key={a.slug} a={a} />
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
