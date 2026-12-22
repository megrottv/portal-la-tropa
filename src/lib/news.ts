import { cacheLife, cacheTag } from "next/cache";
import { defineQuery, type PortableTextBlock } from "next-sanity";
import { client, imageUrl } from "@/sanity/client";

// Las notas se cargan desde Sanity (panel de redacción en /studio).
export type Article = {
  slug: string;
  section: string; // slug de la categoría
  sectionName: string;
  sectionColor: string;
  title: string;
  summary: string;
  author: string;
  authorPhoto?: string;
  publishedAt: string; // ISO
  image: string;
  imageAlt: string;
  caption?: string;
  body: PortableTextBlock[];
  tags: string[];
  views: number;
  videoUrl?: string;
  video?: boolean;
  breaking?: boolean;
  featured?: boolean;
  opinion?: boolean;
  sourceName?: string;
  sourceUrl?: string;
};

const ARTICLES_QUERY = defineQuery(`*[_type == "article" && defined(slug.current) && publishedAt <= now()]
  | order(publishedAt desc) {
    "slug": slug.current, "section": section->slug.current, "sectionName": section->name,
    "sectionColor": section->color, title, summary, publishedAt, body, tags, views, videoUrl,
    breaking, featured, opinion, mainImage, sourceName, sourceUrl,
    "author": author->name, "authorPhoto": author->photo
  }`);

type Raw = Omit<Article, "image" | "imageAlt" | "caption" | "authorPhoto" | "author"> & {
  mainImage?: { asset?: unknown; alt?: string; caption?: string };
  author?: string;
  authorPhoto?: { asset?: unknown };
};

/** Trae todas las notas publicadas. Se cachea y se refresca cada pocos minutos. */
export async function getAllArticles(): Promise<Article[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  const raw = (await client.fetch(ARTICLES_QUERY)) as Raw[];
  return raw.map((r) => ({
    ...r,
    section: r.section ?? "sin-categoria",
    sectionName: r.sectionName ?? "Noticias",
    sectionColor: r.sectionColor ?? "#1f6fb2",
    author: r.author ?? "Redacción",
    authorPhoto: r.authorPhoto?.asset ? imageUrl(r.authorPhoto as never, 160, 160) : undefined,
    image: r.mainImage?.asset ? imageUrl(r.mainImage as never) : "/placeholder.svg",
    imageAlt: r.mainImage?.alt || r.title,
    caption: r.mainImage?.caption,
    body: r.body ?? [],
    tags: r.tags ?? [],
    views: r.views ?? 0,
    video: Boolean(r.videoUrl),
  }));
}

async function newsOnly() {
  return (await getAllArticles()).filter((a) => !a.opinion);
}

export async function latest(n = 10) {
  return (await newsOnly()).slice(0, n);
}
/** Nota principal: la más reciente marcada como "portada", o la última publicada. */
export async function frontPage(n = 7) {
  const list = await newsOnly();
  const hero = list.find((a) => a.featured) ?? list[0];
  if (!hero) return [];
  return [hero, ...list.filter((a) => a.slug !== hero.slug)].slice(0, n);
}
export async function mostRead(n = 5) {
  return [...(await newsOnly())].sort((a, b) => b.views - a.views).slice(0, n);
}
export async function bySection(section: string, n?: number) {
  const list = (await newsOnly()).filter((a) => a.section === section);
  return n ? list.slice(0, n) : list;
}
export async function breaking() {
  return (await newsOnly()).filter((a) => a.breaking);
}
export async function videos(n = 4) {
  return (await newsOnly()).filter((a) => a.video).slice(0, n);
}
export async function opinions(n = 3) {
  return (await getAllArticles()).filter((a) => a.opinion).slice(0, n);
}
export async function getArticle(slug: string) {
  return (await getAllArticles()).find((a) => a.slug === slug);
}
export async function related(article: Article, n = 3) {
  return (await bySection(article.section)).filter((a) => a.slug !== article.slug).slice(0, n);
}

const tz = "America/Argentina/Buenos_Aires";
export function formatTime(iso: string) {
  return new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz }).format(new Date(iso));
}
export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: tz,
  }).format(new Date(iso));
}

/** Convierte un link de YouTube en la URL para incrustarlo. */
export function youtubeEmbed(url?: string) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}
