import type { Metadata } from "next";
import { Inter, Merriweather } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const sans = Inter({ variable: "--font-sans", subsets: ["latin"] });
const serif = Merriweather({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

export const metadata: Metadata = {
  title: {
    default: `${site.name} – ${site.slogan}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  icons: { icon: site.logo, apple: site.logo },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col overflow-x-hidden">{children}</body>
    </html>
  );
}
