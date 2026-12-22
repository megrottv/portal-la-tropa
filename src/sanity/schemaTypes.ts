import { defineArrayMember, defineField, defineType } from "sanity";

const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/* ───────────── Configuración del sitio (un solo documento) ───────────── */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Configuración",
  type: "document",
  groups: [
    { name: "brand", title: "Marca", default: true },
    { name: "colors", title: "Colores y fondo" },
    { name: "audio", title: "Reproductores" },
    { name: "links", title: "Links y redes" },
    { name: "rss", title: "Feeds RSS" },
  ],
  fields: [
    // Marca
    defineField({ name: "name", title: "Nombre del medio", type: "string", group: "brand", validation: (r) => r.required() }),
    defineField({ name: "suffix", title: "Bajada del logo", description: "Texto chico debajo del nombre. Ej: Radio · Noticias", type: "string", group: "brand" }),
    defineField({ name: "slogan", title: "Slogan", type: "string", group: "brand" }),
    defineField({ name: "description", title: "Descripción para Google", type: "text", rows: 2, group: "brand" }),
    defineField({ name: "logo", title: "Logo", description: "Ideal: PNG cuadrado con fondo transparente.", type: "image", group: "brand" }),
    defineField({ name: "logoLight", title: "Logo para fondo oscuro (opcional)", description: "Se usa en el pie de página. Si está vacío, se usa el logo normal.", type: "image", group: "brand" }),
    defineField({ name: "showName", title: "Mostrar el nombre al lado del logo", type: "boolean", initialValue: true, group: "brand" }),
    defineField({ name: "motto", title: "Frase de la barra superior", type: "string", group: "brand" }),
    defineField({ name: "owner", title: "Texto institucional del pie", description: "Ej: Centro de Veteranos de Malvinas de Marcos Paz", type: "string", group: "brand" }),

    // Colores
    defineField({ name: "brandColor", title: "Color principal", description: "Botones, barra de último momento, enlaces.", type: "color", options: { disableAlpha: true }, group: "colors" }),
    defineField({ name: "inkColor", title: "Color oscuro", description: "Títulos, pie de página y bloque de videos.", type: "color", options: { disableAlpha: true }, group: "colors" }),
    defineField({ name: "accentColor", title: "Color de acento", description: "Botón Aportá y detalles dorados.", type: "color", options: { disableAlpha: true }, group: "colors" }),
    defineField({ name: "backgroundColor", title: "Color de fondo de la página", type: "color", options: { disableAlpha: true }, group: "colors" }),
    defineField({ name: "backgroundImage", title: "Imagen de fondo (opcional)", description: "Se ve detrás del contenido, a los costados.", type: "image", group: "colors" }),

    // Reproductores
    defineField({
      name: "streams",
      title: "Reproductores de audio en vivo",
      description: "El primero es el principal. Si cargás más de uno, el oyente puede elegir.",
      type: "array",
      group: "audio",
      of: [
        defineArrayMember({
          type: "object",
          name: "stream",
          fields: [
            defineField({ name: "label", title: "Nombre", type: "string", validation: (r) => r.required() }),
            defineField({ name: "url", title: "URL del streaming", description: "Ej: https://reproductor3.radiolatropa.com/stream", type: "url", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "label", subtitle: "url" } },
        }),
      ],
    }),
    defineField({ name: "showPlayer", title: "Mostrar reproductor en el sitio", type: "boolean", initialValue: true, group: "audio" }),

    // Links
    defineField({ name: "advertiseUrl", title: "Link del botón Publicitá", type: "url", group: "links", validation: (r) => r.uri({ scheme: ["http", "https", "mailto", "tel"] }) }),
    defineField({ name: "donateUrl", title: "Link del botón Aportá", description: "Dejalo vacío para ocultar el botón.", type: "url", group: "links" }),
    defineField({
      name: "social",
      title: "Redes sociales",
      type: "array",
      group: "links",
      of: [
        defineArrayMember({
          type: "object",
          name: "socialLink",
          fields: [
            defineField({
              name: "network",
              title: "Red",
              type: "string",
              options: { list: ["Facebook", "Instagram", "X", "YouTube", "Twitch", "TikTok", "WhatsApp", "Telegram", "Spotify", "Kick"] },
              validation: (r) => r.required(),
            }),
            defineField({ name: "url", title: "Link", type: "url", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "network", subtitle: "url" } },
        }),
      ],
    }),
    defineField({
      name: "footerLinks",
      title: "Links extra del pie (columna “El medio”)",
      description: "Además de las páginas publicadas. Ej: Mirá el vivo en Twitch.",
      type: "array",
      group: "links",
      of: [
        defineArrayMember({
          type: "object",
          name: "footerLink",
          fields: [
            defineField({ name: "label", title: "Texto", type: "string", validation: (r) => r.required() }),
            defineField({ name: "url", title: "Link", type: "url", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "label", subtitle: "url" } },
        }),
      ],
    }),

    // RSS
    defineField({
      name: "rssFeeds",
      title: "Feeds RSS guardados",
      description: "Aparecen en la herramienta “Importar RSS” para elegirlos rápido.",
      type: "array",
      group: "rss",
      of: [
        defineArrayMember({
          type: "object",
          name: "rssFeed",
          fields: [
            defineField({ name: "name", title: "Nombre", type: "string", validation: (r) => r.required() }),
            defineField({ name: "url", title: "URL del feed", type: "url", validation: (r) => r.required() }),
            defineField({ name: "section", title: "Categoría por defecto", type: "reference", to: [{ type: "section" }] }),
          ],
          preview: { select: { title: "name", subtitle: "url" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Configuración del sitio" }) },
});

/* ───────────── Categorías ───────────── */
export const section = defineType({
  name: "section",
  title: "Categoría",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Nombre", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", title: "URL", type: "slug", options: { source: "name", maxLength: 48 }, validation: (r) => r.required() }),
    defineField({ name: "color", title: "Color", type: "string", description: "Código de color, ej: #1d4ed8", initialValue: "#1f6fb2", validation: (r) => r.required().regex(hex, { name: "color" }) }),
    defineField({ name: "order", title: "Orden en el menú", type: "number", initialValue: 10 }),
    defineField({ name: "showInMenu", title: "Mostrar en el menú", type: "boolean", initialValue: true }),
    defineField({ name: "showOnHome", title: "Mostrar bloque en la portada", type: "boolean", initialValue: true }),
  ],
  orderings: [{ title: "Orden del menú", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "slug.current" } },
});

/* ───────────── Páginas (Quiénes somos, Staff…) ───────────── */
export const page = defineType({
  name: "page",
  title: "Página",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Título", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", title: "URL", type: "slug", options: { source: "title", maxLength: 64 }, validation: (r) => r.required() }),
    defineField({ name: "intro", title: "Bajada", type: "text", rows: 2 }),
    defineField({ name: "image", title: "Imagen principal", type: "image", options: { hotspot: true } }),
    defineField({
      name: "body",
      title: "Contenido",
      type: "array",
      of: [
        defineArrayMember({ type: "block" }),
        defineArrayMember({ type: "image", options: { hotspot: true }, fields: [defineField({ name: "caption", title: "Epígrafe", type: "string" })] }),
      ],
    }),
    defineField({ name: "order", title: "Orden en el pie", type: "number", initialValue: 10 }),
    defineField({ name: "showInFooter", title: "Mostrar en el pie (“El medio”)", type: "boolean", initialValue: true }),
  ],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});

export const author = defineType({
  name: "author",
  title: "Autor",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Nombre", type: "string", validation: (r) => r.required() }),
    defineField({ name: "role", title: "Cargo", type: "string", description: "Ej: Periodista, Columnista, Editor de Deportes" }),
    defineField({ name: "photo", title: "Foto", type: "image", options: { hotspot: true } }),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "photo" } },
});

export const article = defineType({
  name: "article",
  title: "Nota",
  type: "document",
  groups: [
    { name: "content", title: "Contenido", default: true },
    { name: "settings", title: "Portada y destacados" },
  ],
  fields: [
    defineField({ name: "title", title: "Título", type: "string", group: "content", validation: (r) => r.required().max(180) }),
    defineField({
      name: "slug",
      title: "URL (slug)",
      type: "slug",
      group: "content",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "section",
      title: "Categoría",
      type: "reference",
      to: [{ type: "section" }],
      group: "content",
      validation: (r) => r.required(),
    }),
    defineField({ name: "summary", title: "Bajada", type: "text", rows: 3, group: "content", validation: (r) => r.required().max(400) }),
    defineField({ name: "author", title: "Autor", type: "reference", to: [{ type: "author" }], group: "content" }),
    defineField({
      name: "publishedAt",
      title: "Fecha de publicación",
      type: "datetime",
      group: "content",
      initialValue: () => new Date().toISOString(),
      validation: (r) => r.required(),
    }),
    defineField({
      name: "mainImage",
      title: "Imagen principal",
      type: "image",
      group: "content",
      options: { hotspot: true },
      fields: [
        defineField({ name: "alt", title: "Texto alternativo", type: "string" }),
        defineField({ name: "caption", title: "Epígrafe", type: "string" }),
      ],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "body",
      title: "Cuerpo de la nota",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({ type: "block" }),
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [defineField({ name: "caption", title: "Epígrafe", type: "string" })],
        }),
      ],
    }),
    defineField({ name: "tags", title: "Etiquetas", type: "array", of: [{ type: "string" }], options: { layout: "tags" }, group: "content" }),
    defineField({
      name: "sourceName",
      title: "Fuente (nombre)",
      description: "Se completa sola al importar por RSS. Se muestra al pie de la nota.",
      type: "string",
      group: "content",
    }),
    defineField({ name: "sourceUrl", title: "Fuente (link)", type: "url", group: "content" }),
    defineField({ name: "breaking", title: "Último momento", description: "Aparece en la barra de último momento y como 'Urgente'.", type: "boolean", initialValue: false, group: "settings" }),
    defineField({ name: "featured", title: "Nota principal de portada", description: "La más reciente marcada se muestra grande arriba de todo.", type: "boolean", initialValue: false, group: "settings" }),
    defineField({ name: "opinion", title: "Es columna de opinión", type: "boolean", initialValue: false, group: "settings" }),
    defineField({ name: "videoUrl", title: "Video (URL de YouTube)", type: "url", group: "settings" }),
    defineField({ name: "views", title: "Lecturas", description: "Ordena 'Lo más leído'.", type: "number", initialValue: 0, group: "settings" }),
  ],
  orderings: [{ title: "Más recientes", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "title", subtitle: "section.name", media: "mainImage", breaking: "breaking" },
    prepare: ({ title, subtitle, media, breaking }) => ({
      title: breaking ? `🔴 ${title}` : title,
      subtitle,
      media,
    }),
  },
});

export const schemaTypes = [article, author, section, page, siteSettings];
