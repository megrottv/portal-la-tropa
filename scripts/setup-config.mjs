// Crea en Sanity la configuración inicial del sitio, las categorías y las páginas
// "Quiénes somos" y "Staff". No pisa lo que ya exista: se puede correr de nuevo sin riesgo.
//   node --env-file=.env.local scripts/setup-config.mjs
import { createClient } from "@sanity/client";

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2026-12-01",
  token: process.env.SANITY_API_WRITE_TOKEN,
  useCdn: false,
});

const k = () => Math.random().toString(36).slice(2, 10);
const p = (text) => ({ _type: "block", _key: k(), style: "normal", markDefs: [], children: [{ _type: "span", _key: k(), text, marks: [] }] });
const color = (hex) => ({ _type: "color", hex });

async function uploadFromUrl(url, filename) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No se pudo descargar ${url}`);
  const asset = await client.assets.upload("image", Buffer.from(await res.arrayBuffer()), { filename });
  return { _type: "image", asset: { _type: "reference", _ref: asset._id } };
}

const sections = [
  ["politica", "Política", "#1d4ed8"],
  ["economia", "Economía", "#047857"],
  ["sociedad", "Sociedad", "#7c3aed"],
  ["deportes", "Deportes", "#ea580c"],
  ["mundo", "Mundo", "#0e7490"],
  ["policiales", "Policiales", "#b91c1c"],
  ["espectaculos", "Espectáculos", "#db2777"],
  ["tecnologia", "Tecnología", "#4f46e5"],
];

const tx = client.transaction();
sections.forEach(([slug, name, c], i) =>
  tx.createIfNotExists({
    _id: `section-${slug}`,
    _type: "section",
    name,
    slug: { _type: "slug", current: slug },
    color: c,
    order: (i + 1) * 10,
    showInMenu: true,
    showOnHome: true,
  }),
);

tx.createIfNotExists({
  _id: "page-quienes-somos",
  _type: "page",
  title: "Quiénes somos",
  slug: { _type: "slug", current: "quienes-somos" },
  intro: "Noticias con valores, periodismo con historia.",
  body: [
    p("Radio La Tropa es un medio del Centro de Veteranos de Malvinas de Marcos Paz."),
    p("Este texto es de ejemplo: editalo desde el panel, en Contenido → Páginas → Quiénes somos."),
  ],
  order: 10,
  showInFooter: true,
});
tx.createIfNotExists({
  _id: "page-staff",
  _type: "page",
  title: "Staff",
  slug: { _type: "slug", current: "staff" },
  intro: "El equipo que hace La Tropa.",
  body: [p("Este texto es de ejemplo: cargá acá al equipo desde el panel, en Contenido → Páginas → Staff.")],
  order: 20,
  showInFooter: true,
});

const existing = await client.fetch(`*[_id == "siteSettings"][0]._id`);
if (!existing) {
  const logo = await uploadFromUrl(
    "https://radiolatropa.com/images/logo/logo_1792783484_6adbb47ccac92.png",
    "logo-la-tropa.png",
  );
  tx.create({
    _id: "siteSettings",
    _type: "siteSettings",
    name: "La Tropa",
    suffix: "Radio · Noticias",
    slogan: "Noticias con valores, periodismo con historia.",
    description: "La Tropa – Noticias con valores, periodismo con historia. Actualidad, historia y valores en un solo lugar.",
    logo,
    showName: true,
    motto: "Las Malvinas fueron, son y serán Argentinas.",
    owner: "Centro de Veteranos de Malvinas de Marcos Paz",
    brandColor: color("#1f6fb2"),
    inkColor: color("#13233a"),
    accentColor: color("#f6b40e"),
    backgroundColor: color("#ffffff"),
    streams: [{ _key: k(), _type: "stream", label: "Radio La Tropa", url: "https://reproductor3.radiolatropa.com/stream" }],
    showPlayer: true,
    advertiseUrl:
      "https://api.whatsapp.com/send/?phone=5491173724680&text=Hola%2C+Estoy+interesado+en+Publicitar+mi+negocio%2Femprendimiento%2Fetc.+en+su+pagina+web",
    donateUrl: "https://wa.link/6idcdg/",
    social: [
      ["Facebook", "https://www.facebook.com/radiolatropa"],
      ["Instagram", "https://www.instagram.com/radiolatropa/"],
      ["X", "https://x.com/radiolatropaar"],
      ["YouTube", "https://www.youtube.com/radiolatropa"],
      ["Twitch", "https://www.twitch.tv/radiolatropa"],
    ].map(([network, url]) => ({ _key: k(), _type: "socialLink", network, url })),
    footerLinks: [{ _key: k(), _type: "footerLink", label: "Mirá el vivo en Twitch", url: "https://www.twitch.tv/radiolatropa" }],
    rssFeeds: [],
  });
}

await tx.commit();
const counts = await client.fetch(`{ "categorias": count(*[_type=="section"]), "paginas": count(*[_type=="page"]), "config": defined(*[_id=="siteSettings"][0]) }`);
console.log("Listo:", counts);
