import type { Metadata } from "next";
import { Inter, Merriweather } from "next/font/google";
import { getSettings } from "@/lib/settings";
import "./globals.css";

const sans = Inter({ variable: "--font-sans", subsets: ["latin"] });
const serif = Merriweather({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: {
      default: s.slogan ? `${s.name} – ${s.slogan}` : s.name,
      template: `%s | ${s.name}`,
    },
    description: s.description,
    icons: { icon: s.logo, apple: s.logo },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col overflow-x-hidden">{children}</body>
    </html>
  );
}
