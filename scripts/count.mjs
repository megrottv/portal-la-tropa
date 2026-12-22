// Muestra cuántas notas, autores e imágenes hay en Sanity.
// Uso: node --env-file=.env.local scripts/count.mjs
import { createClient } from "@sanity/client";

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  token: process.env.SANITY_API_WRITE_TOKEN,
  apiVersion: "2026-12-01",
  useCdn: false,
  perspective: "raw",
});

const r = await client.fetch(`{
  "articles": count(*[_type == "article"]),
  "articleDrafts": count(*[_type == "article" && _id in path("drafts.**")]),
  "notSeeded": *[_type == "article" && !(_id match "article-*") && !(_id match "drafts.article-*")]{ _id, title },
  "authors": count(*[_type == "author"]),
  "images": count(*[_type == "sanity.imageAsset"])
}`);
console.log(JSON.stringify(r, null, 2));
