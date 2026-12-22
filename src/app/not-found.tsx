import Link from "next/link";
import { Footer, Header } from "@/components/layout";

export default function NotFound() {
  return (
    <>
    <Header />
    <main className="mx-auto max-w-2xl flex-1 px-4 py-24 text-center">
      <p className="headline text-7xl font-black text-brand">404</p>
      <h1 className="headline mt-4 text-2xl font-bold text-ink">No encontramos esta página</h1>
      <p className="mt-2 text-muted">Puede que la nota haya sido movida o ya no exista.</p>
      <Link href="/" className="mt-6 inline-block rounded-full bg-ink px-5 py-2 text-sm font-bold text-white hover:bg-brand">
        Volver a la portada
      </Link>
    </main>
    <Footer />
    </>
  );
}
