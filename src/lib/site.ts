// Configuración general del medio. Cambiá acá el nombre, el slogan y las redes.
export const site = {
  name: "La Tropa",
  suffix: "Radio · Noticias",
  slogan: "Noticias con valores, periodismo con historia.",
  description:
    "La Tropa – Noticias con valores, periodismo con historia. Actualidad, historia y valores en un solo lugar.",
  logo: "https://radiolatropa.com/images/logo/logo_1792783484_6adbb47ccac92.png",
  owner: "Centro de Veteranos de Malvinas de Marcos Paz",
  motto: "Las Malvinas fueron, son y serán Argentinas.",
  liveStreamUrl: "https://reproductor3.radiolatropa.com/stream",
  liveLabel: "Radio La Tropa",
  advertiseUrl:
    "https://api.whatsapp.com/send/?phone=5491173724680&text=Hola%2C+Estoy+interesado+en+Publicitar+mi+negocio%2Femprendimiento%2Fetc.+en+su+pagina+web",
  donateUrl: "https://wa.link/6idcdg/",
  social: {
    facebook: "https://www.facebook.com/radiolatropa",
    instagram: "https://www.instagram.com/radiolatropa/",
    x: "https://x.com/radiolatropaar",
    youtube: "https://www.youtube.com/radiolatropa",
    twitch: "https://www.twitch.tv/radiolatropa",
  },
};

export type SectionSlug =
  | "politica"
  | "economia"
  | "sociedad"
  | "deportes"
  | "mundo"
  | "policiales"
  | "espectaculos"
  | "tecnologia";

export const sections: { slug: SectionSlug; name: string; color: string }[] = [
  { slug: "politica", name: "Política", color: "#1d4ed8" },
  { slug: "economia", name: "Economía", color: "#047857" },
  { slug: "sociedad", name: "Sociedad", color: "#7c3aed" },
  { slug: "deportes", name: "Deportes", color: "#ea580c" },
  { slug: "mundo", name: "Mundo", color: "#0e7490" },
  { slug: "policiales", name: "Policiales", color: "#b91c1c" },
  { slug: "espectaculos", name: "Espectáculos", color: "#db2777" },
  { slug: "tecnologia", name: "Tecnología", color: "#4f46e5" },
];

export function getSection(slug: string) {
  return sections.find((s) => s.slug === slug);
}
