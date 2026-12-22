import { defineArrayMember, defineField, defineType } from "sanity";
import { sections } from "../lib/site";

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
    defineField({ name: "title", title: "Título", type: "string", group: "content", validation: (r) => r.required().max(140) }),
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
      title: "Sección",
      type: "string",
      group: "content",
      options: { list: sections.map((s) => ({ title: s.name, value: s.slug })), layout: "dropdown" },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "summary",
      title: "Bajada",
      type: "text",
      rows: 3,
      group: "content",
      validation: (r) => r.required().max(300),
    }),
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
    defineField({ name: "breaking", title: "Último momento", description: "Aparece en la barra roja y como 'Urgente'.", type: "boolean", initialValue: false, group: "settings" }),
    defineField({ name: "featured", title: "Nota principal de portada", description: "La más reciente marcada se muestra grande arriba de todo.", type: "boolean", initialValue: false, group: "settings" }),
    defineField({ name: "opinion", title: "Es columna de opinión", type: "boolean", initialValue: false, group: "settings" }),
    defineField({ name: "videoUrl", title: "Video (URL de YouTube)", type: "url", group: "settings" }),
    defineField({ name: "views", title: "Lecturas", description: "Ordena 'Lo más leído'. Más adelante se puede llenar desde analytics.", type: "number", initialValue: 0, group: "settings" }),
  ],
  orderings: [{ title: "Más recientes", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "title", subtitle: "section", media: "mainImage", breaking: "breaking" },
    prepare: ({ title, subtitle, media, breaking }) => ({
      title: breaking ? `🔴 ${title}` : title,
      subtitle: sections.find((s) => s.slug === subtitle)?.name ?? subtitle,
      media,
    }),
  },
});

export const schemaTypes = [article, author];
