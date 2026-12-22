import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortableText, type PortableTextComponents } from "next-sanity";
import { AdSlot, Card, Kicker, MostRead } from "@/components/cards";
import { ShareButtons } from "@/components/client";
import { formatDate, getAllArticles, getArticle, related, youtubeEmbed } from "@/lib/news";
import { getSection } from "@/lib/site";
import { imageUrl } from "@/sanity/client";

export async function generateStaticParams() {
  const all = await getAllArticles();
  // Con Cache Components hay que devolver al menos un valor: si todavía no hay
  // notas, se usa uno de relleno que termina en "no encontrada" (404).
  if (all.length === 0) return [{ slug: "__sin-notas__" }];
  return all.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/nota/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return { title: "Nota no encontrada" };
  return {
    title: a.title,
    description: a.summary,
    openGraph: { title: a.title, description: a.summary, images: [a.image], type: "article" },
  };
}

export default function ArticlePage({ params }: PageProps<"/nota/[slug]">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <ArticleContent params={params} />
    </Suspense>
  );
}

function Skeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-8">
      <div className="h-10 w-2/3 rounded bg-soft" />
      <div className="mt-4 h-5 w-1/2 rounded bg-soft" />
      <div className="mt-8 aspect-video w-full max-w-4xl rounded-lg bg-soft" />
    </div>
  );
}

const bodyComponents: PortableTextComponents = {
  block: {
    h2: ({ children }) => <h2 className="headline pt-4 text-2xl font-bold text-ink">{children}</h2>,
    h3: ({ children }) => <h3 className="headline pt-2 text-xl font-bold text-ink">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="headline border-l-4 border-brand pl-5 text-xl italic text-ink">{children}</blockquote>
    ),
  },
  marks: {
    link: ({ children, value }) => (
      <a href={value?.href} className="font-semibold text-brand underline" target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc space-y-2 pl-6">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal space-y-2 pl-6">{children}</ol>,
  },
  types: {
    image: ({ value }) =>
      value?.asset ? (
        <figure>
          <div className="relative aspect-video overflow-hidden rounded-lg bg-soft">
            <Image src={imageUrl(value)} alt={value.caption ?? ""} fill sizes="(min-width:1024px) 66vw, 100vw" className="object-cover" />
          </div>
          {value.caption && <figcaption className="mt-2 text-xs text-muted">{value.caption}</figcaption>}
        </figure>
      ) : null,
  },
};

async function ArticleContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) notFound();
  const section = getSection(a.section);
  const more = await related(a);
  const embed = youtubeEmbed(a.videoUrl);
  // Publicidad después del segundo párrafo.
  const firstPart = a.body.slice(0, 2);
  const secondPart = a.body.slice(2);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-4 text-xs font-semibold text-muted">
        <Link href="/" className="hover:text-brand">Inicio</Link>
        <span className="mx-2">/</span>
        <Link href={`/seccion/${a.section}`} className="hover:text-brand">{section?.name}</Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
        <article>
          <Kicker section={a.section} />
          <h1 className="headline mt-2 text-3xl font-black leading-tight text-ink md:text-5xl">{a.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted md:text-xl">{a.summary}</p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-line py-3">
            <div className="flex items-center gap-3 text-sm">
              {a.authorPhoto && (
                <Image src={a.authorPhoto} alt={a.author} width={36} height={36} className="rounded-full" />
              )}
              <span className="font-bold text-ink">{a.author}</span>
              <span className="text-line">|</span>
              <time className="text-muted" dateTime={a.publishedAt}>{formatDate(a.publishedAt)}</time>
            </div>
            <ShareButtons title={a.title} />
          </div>

          <figure className="mt-6">
            {embed ? (
              <div className="aspect-video overflow-hidden rounded-lg bg-black">
                <iframe
                  src={embed}
                  title={a.title}
                  className="size-full"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="relative aspect-video overflow-hidden rounded-lg bg-soft">
                <Image src={a.image} alt={a.imageAlt} fill priority sizes="(min-width:1024px) 66vw, 100vw" className="object-cover" />
              </div>
            )}
            {a.caption && <figcaption className="mt-2 text-xs text-muted">{a.caption}</figcaption>}
          </figure>

          <div className="article-body mt-8 space-y-5 text-[1.075rem] leading-8 text-gray-800">
            <PortableText value={firstPart} components={bodyComponents} />
            {secondPart.length > 0 && <AdSlot className="my-6 h-28" />}
            <PortableText value={secondPart} components={bodyComponents} />
          </div>

          {a.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {a.tags.map((t) => (
                <span key={t} className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-ink">#{t}</span>
              ))}
            </div>
          )}

          {more.length > 0 && (
            <section className="mt-12">
              <h2 className="mb-5 border-b-2 border-ink pb-2 text-xl font-black uppercase text-ink">Te puede interesar</h2>
              <div className="grid gap-6 sm:grid-cols-3">
                {more.map((r) => (
                  <Card key={r.slug} a={r} />
                ))}
              </div>
            </section>
          )}
        </article>

        <aside className="space-y-8">
          <AdSlot className="h-64" label="Publicidad 300 × 250" />
          <div className="lg:sticky lg:top-48">
            <MostRead />
          </div>
        </aside>
      </div>
    </div>
  );
}
