"use client";

import { colorInput } from "@sanity/color-input";
import { CogIcon } from "@sanity/icons/Cog";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { DownloadIcon } from "@sanity/icons/Download";
import { TagIcon } from "@sanity/icons/Tag";
import { UsersIcon } from "@sanity/icons/Users";
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { RssImportTool } from "./src/sanity/RssImportTool";
import { schemaTypes } from "./src/sanity/schemaTypes";

const SINGLETON = "siteSettings";

export default defineConfig({
  basePath: "/studio",
  title: "La Tropa – Redacción",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // "Configuración" es un documento único: no se puede crear otro.
    templates: (templates) => templates.filter((t) => t.schemaType !== SINGLETON),
  },
  document: {
    actions: (actions, ctx) =>
      ctx.schemaType === SINGLETON
        ? actions.filter((a) => ["publish", "discardChanges", "restore"].includes(a.action ?? ""))
        : actions,
  },
  plugins: [
    structureTool({
      title: "Contenido",
      structure: (S) =>
        S.list()
          .title("Contenido")
          .items([
            S.documentTypeListItem("article").title("Notas").icon(DocumentTextIcon),
            S.documentTypeListItem("section").title("Categorías").icon(TagIcon),
            S.documentTypeListItem("page").title("Páginas").icon(DocumentsIcon),
            S.documentTypeListItem("author").title("Autores").icon(UsersIcon),
            S.divider(),
            S.listItem()
              .title("Configuración")
              .icon(CogIcon)
              .child(S.document().schemaType(SINGLETON).documentId(SINGLETON).title("Configuración del sitio")),
          ]),
    }),
    colorInput(),
    visionTool({ defaultApiVersion: apiVersion, title: "Consultas" }),
  ],
  tools: (prev) => [
    ...prev,
    { name: "rss", title: "Importar RSS", icon: DownloadIcon, component: RssImportTool },
  ],
});
