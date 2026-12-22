import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdSlot, Card, MostRead, RowCard } from "@/components/cards";
import { bySection } from "@/lib/news";
import { getSection, getSections } from "@/lib/settings";

export async function generateStaticParams() {
  const sections = await getSections();
  // Con Cache Components hay que devolver al menos un valor.
  if (sections.length === 0) return [{ slug: "__sin-categorias__" }];
  return sections.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/seccion/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = await getSection(slug);
  return { title: s ? `${s.name}: últimas noticias` : "Sección" };
}

export default function SectionPage({ params }: PageProps<"/seccion/[slug]">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <SectionContent params={params} />
    </Suspense>
  );
}

function Skeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-8">
      <div className="h-10 w-2/3 rounded bg-soft" />
      <div className="mt-4 h-5 w-1/2 rounded bg-soft" />
      <div className="mt-8 aspect-video w-full max-w-4xl rounded-lg bg-soft" />
    </div>
  );
}

async function SectionContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const section = await getSection(slug);
  if (!section) notFound();
  const list = await bySection(slug);
  const [first, second, ...rest] = list;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <header className="mb-8 border-b-4 pb-3" style={{ borderColor: section.color }}>
        <h1 className="headline text-4xl font-black text-ink md:text-5xl">{section.name}</h1>
        <p className="mt-1 text-muted">Las últimas noticias de {section.name.toLowerCase()}.</p>
      </header>

      {list.length === 0 ? (
        <p className="text-muted">Todavía no hay notas en esta sección.</p>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-8">
            <div className="grid gap-6 md:grid-cols-2">
              {first && <Card a={first} showSummary big />}
              {second && <Card a={second} showSummary big />}
            </div>
            <div className="space-y-6">
              {rest.map((a) => (
                <RowCard key={a.slug} a={a} />
              ))}
            </div>
          </div>
          <aside className="space-y-8">
            <AdSlot className="h-64" label="Publicidad 300 × 250" />
            <MostRead />
          </aside>
        </div>
      )}
    </div>
  );
}
