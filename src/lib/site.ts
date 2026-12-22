// Valores POR DEFECTO del sitio. Lo que se carga en el panel (/studio → Configuración)
// tiene prioridad; esto solo se usa si un campo queda vacío.
export const defaults = {
  name: "La Tropa",
  suffix: "Radio · Noticias",
  slogan: "Noticias con valores, periodismo con historia.",
  description:
    "La Tropa – Noticias con valores, periodismo con historia. Actualidad, historia y valores en un solo lugar.",
  logo: "https://radiolatropa.com/images/logo/logo_1792783484_6adbb47ccac92.png",
  showName: true,
  owner: "Centro de Veteranos de Malvinas de Marcos Paz",
  motto: "Las Malvinas fueron, son y serán Argentinas.",
  colors: {
    brand: "#1f6fb2",
    ink: "#13233a",
    accent: "#f6b40e",
    background: "#ffffff",
  },
  streams: [{ label: "Radio La Tropa", url: "https://reproductor3.radiolatropa.com/stream" }],
  showPlayer: true,
  advertiseUrl:
    "https://api.whatsapp.com/send/?phone=5491173724680&text=Hola%2C+Estoy+interesado+en+Publicitar+mi+negocio%2Femprendimiento%2Fetc.+en+su+pagina+web",
  donateUrl: "https://wa.link/6idcdg/",
  social: [
    { network: "Facebook", url: "https://www.facebook.com/radiolatropa" },
    { network: "Instagram", url: "https://www.instagram.com/radiolatropa/" },
    { network: "X", url: "https://x.com/radiolatropaar" },
    { network: "YouTube", url: "https://www.youtube.com/radiolatropa" },
    { network: "Twitch", url: "https://www.twitch.tv/radiolatropa" },
  ],
  footerLinks: [{ label: "Mirá el vivo en Twitch", url: "https://www.twitch.tv/radiolatropa" }],
};

export type Stream = { label: string; url: string };
export type Section = { slug: string; name: string; color: string; showInMenu: boolean; showOnHome: boolean };
