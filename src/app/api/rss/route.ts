// Lee feeds RSS/Atom para el importador del panel (/studio → Importar RSS).
//   GET /api/rss?url=<feed>     → { title, items: [...] }
//   GET /api/rss?image=<url>    → bytes de la imagen (para subirla a Sanity)
// Solo acepta direcciones públicas http(s), con tiempo y tamaño limitados.
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { XMLParser } from "fast-xml-parser";
import { type NextRequest, NextResponse } from "next/server";

const MAX_FEED = 5 * 1024 * 1024;
const MAX_IMAGE = 10 * 1024 * 1024;
const TIMEOUT = 12_000;

function isPrivate(ip: string) {
  if (ip.includes(":")) {
    const v = ip.toLowerCase();
    return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:127.") || v.startsWith("::ffff:10.") || v.startsWith("::ffff:192.168.");
  }
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

async function assertPublicUrl(raw: string) {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new Error("La dirección no es válida.");
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error("Solo se aceptan direcciones http o https.");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => []);
  if (!addrs.length) throw new Error("No se encontró ese sitio.");
  if (addrs.some((a) => isPrivate(a.address))) throw new Error("Esa dirección no está permitida.");
  return u;
}

async function fetchLimited(url: URL, max: number, accept: string) {
  let current = url;
  for (let hop = 0; hop < 4; hop++) {
    const res = await fetch(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT),
      headers: { "user-agent": "Mozilla/5.0 (compatible; PortalNoticiasRSS/1.0)", accept },
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = await assertPublicUrl(new URL(res.headers.get("location")!, current).toString());
      continue;
    }
    if (!res.ok) throw new Error(`El sitio respondió con error ${res.status}.`);
    const len = Number(res.headers.get("content-length") || 0);
    if (len > max) throw new Error("El archivo es demasiado grande.");
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.byteLength > max) throw new Error("El archivo es demasiado grande.");
    return { res, buf };
  }
  throw new Error("Demasiadas redirecciones.");
}

const text = (v: unknown): string => {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (Array.isArray(v)) return text(v[0]);
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    return text(o["#text"] ?? o["@_href"] ?? "");
  }
  return "";
};

const decode = (s: string) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

const stripHtml = (html: string) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

function paragraphs(html: string) {
  return html
    .split(/<\/p>|<br\s*\/?>\s*<br\s*\/?>|\n{2,}/i)
    .map(stripHtml)
    .filter((p) => p.length > 1);
}

function firstImg(html: string) {
  return html.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1];
}

function pickImage(item: Record<string, unknown>, html: string): string | undefined {
  const arr = (v: unknown) => (Array.isArray(v) ? v : v ? [v] : []) as Record<string, unknown>[];
  for (const e of arr(item.enclosure)) {
    const t = text(e["@_type"]);
    if (!t || t.startsWith("image")) {
      const u = text(e["@_url"]);
      if (u) return u;
    }
  }
  for (const key of ["media:content", "media:thumbnail"]) {
    for (const m of arr(item[key])) {
      const u = text(m["@_url"]);
      if (u) return u;
    }
  }
  const group = item["media:group"] as Record<string, unknown> | undefined;
  if (group) for (const m of arr(group["media:content"])) if (text(m["@_url"])) return text(m["@_url"]);
  return firstImg(html);
}

function parseFeed(xml: string) {
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", cdataPropName: false, processEntities: true });
  const doc = parser.parse(xml);
  const list = (v: unknown) => (Array.isArray(v) ? v : v ? [v] : []) as Record<string, unknown>[];

  if (doc.rss?.channel || doc["rdf:RDF"]) {
    const ch = doc.rss?.channel ?? doc["rdf:RDF"].channel;
    const items = list(doc.rss?.channel?.item ?? doc["rdf:RDF"]?.item);
    return {
      title: stripHtml(text(ch?.title)),
      items: items.map((it) => {
        const full = text(it["content:encoded"]);
        const desc = text(it.description);
        const html = full || desc;
        return {
          title: stripHtml(text(it.title)),
          link: text(it.link) || text(it.guid),
          date: text(it.pubDate) || text(it["dc:date"]),
          summary: stripHtml(desc || full).slice(0, 400),
          paragraphs: paragraphs(html),
          image: pickImage(it, html),
          author: stripHtml(text(it["dc:creator"]) || text(it.author)),
        };
      }),
    };
  }
  if (doc.feed) {
    const entries = list(doc.feed.entry);
    return {
      title: stripHtml(text(doc.feed.title)),
      items: entries.map((e) => {
        const links = list(e.link);
        const alt = links.find((l) => !l["@_rel"] || l["@_rel"] === "alternate") ?? links[0];
        const html = text(e.content) || text(e.summary);
        return {
          title: stripHtml(text(e.title)),
          link: text(alt?.["@_href"]),
          date: text(e.published) || text(e.updated),
          summary: stripHtml(text(e.summary) || html).slice(0, 400),
          paragraphs: paragraphs(html),
          image: pickImage(e, html),
          author: stripHtml(text((e.author as Record<string, unknown>)?.name)),
        };
      }),
    };
  }
  throw new Error("Eso no parece un feed RSS o Atom.");
}

export async function GET(req: NextRequest) {
  const feedUrl = req.nextUrl.searchParams.get("url");
  const imageUrl = req.nextUrl.searchParams.get("image");
  try {
    if (imageUrl) {
      const u = await assertPublicUrl(imageUrl);
      const { res, buf } = await fetchLimited(u, MAX_IMAGE, "image/*");
      const type = res.headers.get("content-type") || "";
      if (!type.startsWith("image/")) throw new Error("Eso no es una imagen.");
      return new NextResponse(buf, { headers: { "content-type": type, "cache-control": "no-store" } });
    }
    if (feedUrl) {
      const u = await assertPublicUrl(feedUrl);
      const { buf } = await fetchLimited(u, MAX_FEED, "application/rss+xml, application/atom+xml, application/xml, text/xml, */*");
      const feed = parseFeed(new TextDecoder("utf-8").decode(buf));
      return NextResponse.json({ ...feed, items: feed.items.filter((i) => i.title && i.link).slice(0, 50) });
    }
    return NextResponse.json({ error: "Falta el parámetro url." }, { status: 400 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "No se pudo leer el feed.";
    return NextResponse.json({ error: msg === "fetch failed" ? "No se pudo conectar con ese sitio." : msg }, { status: 400 });
  }
}
