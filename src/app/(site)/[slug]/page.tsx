import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PortableText } from "next-sanity";
import { bodyComponents } from "@/components/portable";
import { getPage, getPages } from "@/lib/settings";

// Páginas institucionales cargadas en el panel (Contenido → Páginas):
// Quiénes somos, Staff, Contacto, etc. Quedan en /<url-de-la-página>.
export async function generateStaticParams() {
  const pages = await getPages();
  // Con Cache Components hay que devolver al menos un valor.
  if (pages.length === 0) return [{ slug: "__sin-paginas__" }];
  return pages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPage(slug);
  if (!p) return { title: "Página no encontrada" };
  return { title: p.title, description: p.intro };
}

export default function InstitutionalPage({ params }: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-3xl animate-pulse px-4 py-10" />}>
      <PageContent params={params} />
    </Suspense>
  );
}

async function PageContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getPage(slug);
  if (!p) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <header className="border-b-4 border-brand pb-4">
        <h1 className="headline text-4xl font-black text-ink md:text-5xl">{p.title}</h1>
        {p.intro && <p className="mt-3 text-lg text-muted">{p.intro}</p>}
      </header>
      {p.image && (
        <div className="relative mt-8 aspect-video overflow-hidden rounded-lg bg-soft">
          <Image src={p.image} alt={p.title} fill sizes="(min-width:768px) 768px, 100vw" className="object-cover" priority />
        </div>
      )}
      <div className="mt-8 space-y-5 text-[1.075rem] leading-8 text-gray-800">
        <PortableText value={p.body} components={bodyComponents} />
      </div>
    </article>
  );
}
