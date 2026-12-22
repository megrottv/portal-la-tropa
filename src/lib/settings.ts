import { cacheLife, cacheTag } from "next/cache";
import type { PortableTextBlock } from "next-sanity";
import { client, imageUrl } from "@/sanity/client";
import { defaults, type Section, type Stream } from "./site";

export type Settings = {
  name: string;
  suffix: string;
  slogan: string;
  description: string;
  logo: string;
  logoLight: string;
  showName: boolean;
  motto: string;
  owner: string;
  colors: { brand: string; brandDark: string; ink: string; accent: string; background: string };
  backgroundImage?: string;
  streams: Stream[];
  showPlayer: boolean;
  advertiseUrl?: string;
  donateUrl?: string;
  social: { network: string; url: string }[];
  footerLinks: { label: string; url: string }[];
};

type Img = { asset?: { _ref?: string } } | null;
type RawSettings = Partial<{
  name: string;
  suffix: string;
  slogan: string;
  description: string;
  logo: Img;
  logoLight: Img;
  showName: boolean;
  motto: string;
  owner: string;
  brandColor: { hex?: string };
  inkColor: { hex?: string };
  accentColor: { hex?: string };
  backgroundColor: { hex?: string };
  backgroundImage: Img;
  streams: Stream[];
  showPlayer: boolean;
  advertiseUrl: string;
  donateUrl: string;
  social: { network: string; url: string }[];
  footerLinks: { label: string; url: string }[];
}>;

/** Oscurece un color hex (para el tono "hover" del color principal). */
function darken(hex: string, amount = 0.25) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  const f = (v: number) => Math.max(0, Math.round(v * (1 - amount)));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

const logoUrl = (img: Img, size = 256) =>
  img?.asset ? imageUrl(img as never, size, size).replace("fit=crop", "fit=max") : undefined;

/** Configuración del sitio (panel → Configuración), con valores por defecto. */
export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheLife("minutes");
  cacheTag("settings");
  const r: RawSettings = (await client.fetch(`*[_id == "siteSettings"][0]`)) ?? {};
  const brand = r.brandColor?.hex || defaults.colors.brand;
  const logo = logoUrl(r.logo ?? null) || defaults.logo;
  const streams = (r.streams ?? []).filter((s) => s?.url);
  return {
    name: r.name || defaults.name,
    suffix: r.suffix ?? defaults.suffix,
    slogan: r.slogan ?? defaults.slogan,
    description: r.description || defaults.description,
    logo,
    logoLight: logoUrl(r.logoLight ?? null) || logo,
    showName: r.showName ?? defaults.showName,
    motto: r.motto ?? defaults.motto,
    owner: r.owner ?? defaults.owner,
    colors: {
      brand,
      brandDark: darken(brand),
      ink: r.inkColor?.hex || defaults.colors.ink,
      accent: r.accentColor?.hex || defaults.colors.accent,
      background: r.backgroundColor?.hex || defaults.colors.background,
    },
    backgroundImage: r.backgroundImage?.asset
      ? imageUrl(r.backgroundImage as never, 2400, 1600).replace("fit=crop", "fit=max")
      : undefined,
    streams: streams.length ? streams : defaults.streams,
    showPlayer: r.showPlayer ?? defaults.showPlayer,
    advertiseUrl: r.advertiseUrl ?? defaults.advertiseUrl,
    donateUrl: r.donateUrl ?? defaults.donateUrl,
    social: r.social?.length ? r.social.filter((s) => s?.url) : defaults.social,
    footerLinks: r.footerLinks ?? defaults.footerLinks,
  };
}

/** Categorías publicadas, en el orden del menú. */
export async function getSections(): Promise<Section[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("sections");
  const list: (Partial<Section> & { slug?: string })[] = await client.fetch(
    `*[_type == "section" && defined(slug.current)] | order(order asc, name asc){
      name, "slug": slug.current, color, showInMenu, showOnHome
    }`,
  );
  return list.map((s) => ({
    slug: s.slug!,
    name: s.name ?? s.slug!,
    color: s.color || defaults.colors.brand,
    showInMenu: s.showInMenu ?? true,
    showOnHome: s.showOnHome ?? true,
  }));
}

export async function getSection(slug: string) {
  return (await getSections()).find((s) => s.slug === slug);
}

export type Page = {
  title: string;
  slug: string;
  intro?: string;
  image?: string;
  body: PortableTextBlock[];
  showInFooter: boolean;
};

/** Páginas publicadas (Quiénes somos, Staff…). */
export async function getPages(): Promise<Page[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("pages");
  const list: (Omit<Page, "image" | "body"> & { image?: Img; body?: PortableTextBlock[] })[] = await client.fetch(
    `*[_type == "page" && defined(slug.current)] | order(order asc, title asc){
      title, "slug": slug.current, intro, image, body, showInFooter
    }`,
  );
  return list.map((p) => ({
    ...p,
    image: p.image?.asset ? imageUrl(p.image as never) : undefined,
    body: p.body ?? [],
    showInFooter: p.showInFooter ?? true,
  }));
}

export async function getPage(slug: string) {
  return (await getPages()).find((p) => p.slug === slug);
}
