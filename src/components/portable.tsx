import Image from "next/image";
import type { PortableTextComponents } from "next-sanity";
import { imageUrl } from "@/sanity/client";

/** Cómo se muestra el texto cargado en el panel (notas y páginas). */
export const bodyComponents: PortableTextComponents = {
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
