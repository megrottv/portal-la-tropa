"use client";

import { Badge, Box, Button, Card, Checkbox, Flex, Heading, Select, Spinner, Stack, Text, TextInput } from "@sanity/ui";
import { useEffect, useMemo, useState } from "react";
import { useClient } from "sanity";
import { apiVersion } from "./env";

type FeedItem = {
  title: string;
  link: string;
  date: string;
  summary: string;
  paragraphs: string[];
  image?: string;
  author?: string;
};
type SavedFeed = { name: string; url: string; section?: string };
type Section = { _id: string; name: string };

const key = () => Math.random().toString(36).slice(2, 10);
const block = (t: string) => ({
  _type: "block",
  _key: key(),
  style: "normal",
  markDefs: [],
  children: [{ _type: "span", _key: key(), text: t, marks: [] }],
});

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

function toIso(d: string) {
  const t = Date.parse(d);
  return Number.isNaN(t) ? new Date().toISOString() : new Date(Math.min(t, Date.now())).toISOString();
}

export function RssImportTool() {
  const client = useClient({ apiVersion });
  const [saved, setSaved] = useState<SavedFeed[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [url, setUrl] = useState("");
  const [feedName, setFeedName] = useState("");
  const [section, setSection] = useState("");
  const [items, setItems] = useState<FeedItem[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [existing, setExisting] = useState<Set<string>>(new Set());
  const [fullText, setFullText] = useState(false);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState<{ tone: "positive" | "critical" | "caution"; text: string } | null>(null);
  const [progress, setProgress] = useState("");

  useEffect(() => {
    client
      .fetch(`{
        "feeds": *[_id == "siteSettings"][0].rssFeeds[]{ name, url, "section": section._ref },
        "sections": *[_type == "section" && !(_id in path("drafts.**"))] | order(order asc){ _id, name }
      }`)
      .then((r: { feeds: SavedFeed[] | null; sections: Section[] }) => {
        setSaved(r.feeds ?? []);
        setSections(r.sections ?? []);
        if (r.sections?.[0]) setSection((s) => s || r.sections[0]._id);
      });
  }, [client]);

  const readFeed = async (feedUrl = url) => {
    if (!feedUrl) return;
    setLoading(true);
    setMessage(null);
    setItems([]);
    setSelected(new Set());
    try {
      const res = await fetch(`/api/rss?url=${encodeURIComponent(feedUrl)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo leer el feed.");
      setFeedName((n) => n || data.title || new URL(feedUrl).hostname);
      setItems(data.items);
      const links: string[] = data.items.map((i: FeedItem) => i.link);
      const found: string[] = await client.fetch(`*[_type == "article" && sourceUrl in $links].sourceUrl`, { links });
      setExisting(new Set(found));
      setSelected(new Set(data.items.map((_: FeedItem, i: number) => i).filter((i: number) => !found.includes(data.items[i].link))));
      if (!data.items.length) setMessage({ tone: "caution", text: "El feed no tiene noticias." });
    } catch (e) {
      setMessage({ tone: "critical", text: e instanceof Error ? e.message : "Error leyendo el feed." });
    } finally {
      setLoading(false);
    }
  };

  const chooseSaved = (i: string) => {
    const f = saved[Number(i)];
    if (!f) return;
    setUrl(f.url);
    setFeedName(f.name);
    if (f.section) setSection(f.section);
    readFeed(f.url);
  };

  const toggle = (i: number) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  const allSelected = useMemo(() => items.length > 0 && selected.size === items.length, [items, selected]);

  const doImport = async () => {
    if (!section) {
      setMessage({ tone: "critical", text: "Elegí una categoría (si no hay ninguna, creala en Contenido → Categorías)." });
      return;
    }
    setImporting(true);
    setMessage(null);
    let ok = 0;
    let fail = 0;
    const list = [...selected].sort((a, b) => a - b).map((i) => items[i]);
    for (const [n, it] of list.entries()) {
      setProgress(`Importando ${n + 1} de ${list.length}: ${it.title}`);
      try {
        let mainImage;
        if (it.image) {
          const imgRes = await fetch(`/api/rss?image=${encodeURIComponent(it.image)}`);
          if (imgRes.ok) {
            const blob = await imgRes.blob();
            const asset = await client.assets.upload("image", blob, { filename: slugify(it.title) || "imagen" });
            mainImage = { _type: "image", asset: { _type: "reference", _ref: asset._id }, alt: it.title };
          }
        }
        const source = feedName || new URL(it.link).hostname;
        const bodyText = fullText && it.paragraphs.length ? it.paragraphs : [it.summary].filter(Boolean);
        const body = [
          ...bodyText.map(block),
          {
            _type: "block",
            _key: key(),
            style: "normal",
            markDefs: [{ _type: "link", _key: "src", href: it.link }],
            children: [
              { _type: "span", _key: key(), text: "Fuente: ", marks: [] },
              { _type: "span", _key: key(), text: source, marks: ["src"] },
            ],
          },
        ];
        await client.create({
          _id: `drafts.${crypto.randomUUID()}`,
          _type: "article",
          title: it.title,
          slug: { _type: "slug", current: `${slugify(it.title)}-${key().slice(0, 4)}` },
          section: { _type: "reference", _ref: section },
          summary: (it.summary || it.title).slice(0, 400),
          publishedAt: toIso(it.date),
          body,
          tags: [],
          sourceName: source,
          sourceUrl: it.link,
          ...(mainImage ? { mainImage } : {}),
          breaking: false,
          featured: false,
          opinion: false,
          views: 0,
        });
        ok++;
      } catch {
        fail++;
      }
    }
    setProgress("");
    setImporting(false);
    setExisting((e) => new Set([...e, ...list.map((i) => i.link)]));
    setSelected(new Set());
    setMessage({
      tone: fail ? "caution" : "positive",
      text: `Se importaron ${ok} noticia(s) como BORRADOR${fail ? ` (${fail} con error)` : ""}. Revisalas en Contenido → Notas y tocá Publish para que salgan en el sitio.`,
    });
  };

  return (
    <Box padding={4} style={{ maxWidth: 960, margin: "0 auto" }}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Heading size={3}>Importar noticias desde RSS</Heading>
          <Text muted size={2}>
            Leé un feed, elegí las noticias y se crean como <b>borradores</b> con su foto y la fuente. Nada se publica hasta que
            lo revises y toques <b>Publish</b>.
          </Text>
        </Stack>

        <Card padding={4} radius={3} shadow={1}>
          <Stack gap={4}>
            {saved.length > 0 && (
              <Stack gap={2}>
                <Text size={1} weight="semibold">Feeds guardados</Text>
                <Select onChange={(e) => chooseSaved(e.currentTarget.value)} defaultValue="">
                  <option value="" disabled>Elegí un feed…</option>
                  {saved.map((f, i) => (
                    <option key={i} value={i}>{f.name}</option>
                  ))}
                </Select>
              </Stack>
            )}
            <Stack gap={2}>
              <Text size={1} weight="semibold">Dirección del feed</Text>
              <Flex gap={2}>
                <Box flex={1}>
                  <TextInput
                    value={url}
                    placeholder="https://sitio.com/feed"
                    onChange={(e) => {
                      setUrl(e.currentTarget.value);
                      setFeedName("");
                    }}
                    onKeyDown={(e) => e.key === "Enter" && readFeed()}
                  />
                </Box>
                <Button text="Leer feed" tone="primary" onClick={() => readFeed()} disabled={!url || loading} />
              </Flex>
              <Text size={1} muted>Podés guardar feeds para usarlos seguido en Configuración → Feeds RSS.</Text>
            </Stack>
            <Flex gap={4} wrap="wrap">
              <Stack gap={2} style={{ minWidth: 240 }}>
                <Text size={1} weight="semibold">Categoría</Text>
                <Select value={section} onChange={(e) => setSection(e.currentTarget.value)}>
                  {sections.length === 0 && <option value="">(no hay categorías)</option>}
                  {sections.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </Select>
              </Stack>
              <Stack gap={2} style={{ minWidth: 240 }}>
                <Text size={1} weight="semibold">Nombre de la fuente</Text>
                <TextInput value={feedName} onChange={(e) => setFeedName(e.currentTarget.value)} placeholder="Ej: Agencia de noticias" />
              </Stack>
            </Flex>
            <Flex align="center" gap={2}>
              <Checkbox id="full" checked={fullText} onChange={() => setFullText(!fullText)} />
              <Text size={1}>
                <label htmlFor="full">Copiar el texto completo si el feed lo trae (por defecto solo la bajada y el link a la fuente)</label>
              </Text>
            </Flex>
          </Stack>
        </Card>

        {loading && (
          <Flex align="center" gap={3}><Spinner /><Text>Leyendo el feed…</Text></Flex>
        )}
        {message && (
          <Card padding={3} radius={2} tone={message.tone}><Text>{message.text}</Text></Card>
        )}

        {items.length > 0 && (
          <Stack gap={3}>
            <Flex align="center" justify="space-between" gap={3} wrap="wrap">
              <Flex align="center" gap={2}>
                <Checkbox
                  checked={allSelected}
                  onChange={() => setSelected(allSelected ? new Set() : new Set(items.map((_, i) => i)))}
                />
                <Text size={1}>{selected.size} de {items.length} seleccionadas</Text>
              </Flex>
              <Button
                text={importing ? "Importando…" : `Importar ${selected.size} como borrador`}
                tone="positive"
                disabled={!selected.size || importing}
                onClick={doImport}
              />
            </Flex>
            {progress && <Text size={1} muted>{progress}</Text>}
            {items.map((it, i) => (
              <Card key={it.link + i} padding={3} radius={2} border tone={selected.has(i) ? "primary" : "default"}>
                <Flex gap={3} align="flex-start">
                  <Box paddingTop={1}>
                    <Checkbox checked={selected.has(i)} onChange={() => toggle(i)} />
                  </Box>
                  {it.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={it.image} alt="" style={{ width: 96, height: 64, objectFit: "cover", borderRadius: 4, flexShrink: 0 }} />
                  ) : (
                    <Box style={{ width: 96, height: 64, background: "var(--card-muted-bg-color, #eee)", borderRadius: 4, flexShrink: 0 }} />
                  )}
                  <Stack gap={2} flex={1}>
                    <Text weight="semibold">{it.title}</Text>
                    <Text size={1} muted>{it.summary.slice(0, 180)}{it.summary.length > 180 ? "…" : ""}</Text>
                    <Flex gap={2} align="center">
                      {it.date && <Text size={0} muted>{new Date(toIso(it.date)).toLocaleString("es-AR")}</Text>}
                      {existing.has(it.link) && <Badge tone="caution">Ya importada</Badge>}
                      {!it.image && <Badge>Sin foto</Badge>}
                    </Flex>
                  </Stack>
                </Flex>
              </Card>
            ))}
          </Stack>
        )}
      </Stack>
    </Box>
  );
}
