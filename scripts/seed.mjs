// Carga notas de EJEMPLO en Sanity para que el portal no arranque vacío.
// Uso:  npm run seed      (lee las claves de .env.local)
// Se puede correr varias veces: usa IDs fijos y reemplaza los documentos.
import { createClient } from "@sanity/client";

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  token: process.env.SANITY_API_WRITE_TOKEN,
  apiVersion: "2026-12-01",
  useCdn: false,
});

if (!client.config().projectId || !client.config().token) {
  console.error("Faltan claves de Sanity en .env.local. Ejecutá `vercel env pull .env.local`.");
  process.exit(1);
}

const authors = [
  ["laura-mendez", "Laura Méndez", "Periodista de Política"],
  ["martin-rios", "Martín Ríos", "Periodista de Política"],
  ["diego-sosa", "Diego Sosa", "Editor de Economía"],
  ["carla-benitez", "Carla Benítez", "Periodista de Economía"],
  ["sofia-herrera", "Sofía Herrera", "Periodista de Sociedad"],
  ["pablo-gomez", "Pablo Gómez", "Periodista de Sociedad"],
  ["nicolas-farias", "Nicolás Farías", "Editor de Deportes"],
  ["julieta-paz", "Julieta Paz", "Periodista de Deportes"],
  ["ana-castro", "Ana Castro", "Periodista de Internacionales"],
  ["tomas-vidal", "Tomás Vidal", "Periodista de Internacionales"],
  ["romina-luna", "Romina Luna", "Periodista de Policiales"],
  ["valentina-ruiz", "Valentina Ruiz", "Periodista de Espectáculos"],
  ["federico-ledesma", "Federico Ledesma", "Periodista de Tecnología"],
  ["ricardo-albornoz", "Ricardo Albornoz", "Columnista"],
  ["marina-quiroga", "Marina Quiroga", "Columnista"],
  ["esteban-moyano", "Esteban Moyano", "Columnista"],
];

// [slug, sección, título, bajada, autor, horas atrás, lecturas, extras]
const notes = [
  ["congreso-debate-presupuesto", "politica", "El Congreso abre una semana clave para el debate del Presupuesto", "Oficialismo y oposición negocian cambios en el texto antes de la sesión. Los gobernadores piden más fondos para obras.", "laura-mendez", 1, 18420, { breaking: true, featured: true }],
  ["gobernadores-cumbre-federal", "politica", "Gobernadores se reúnen en una cumbre federal para reclamar por la coparticipación", "El encuentro reunió a mandatarios de doce provincias, que firmaron un documento conjunto.", "martin-rios", 5, 9210],
  ["reforma-electoral-propuesta", "politica", "Presentan un proyecto de reforma electoral con boleta única en todo el país", "La iniciativa busca unificar el sistema de votación para las próximas elecciones.", "laura-mendez", 9, 6120],
  ["inflacion-dato-mensual", "economia", "La inflación de noviembre fue la más baja del año y se acerca al objetivo oficial", "Los alimentos mostraron una desaceleración marcada; servicios y alquileres siguen arriba del promedio.", "diego-sosa", 2, 24800, { breaking: true }],
  ["dolar-hoy-mercados", "economia", "Dólar hoy: cómo cerraron las cotizaciones y qué esperan los analistas", "Las variantes financieras operaron estables en una jornada de bajo volumen.", "diego-sosa", 3, 31200],
  ["pymes-creditos-tasa", "economia", "Lanzan una nueva línea de créditos para pymes con tasa preferencial", "Los préstamos estarán destinados a capital de trabajo y compra de maquinaria.", "carla-benitez", 11, 5400],
  ["aguinaldo-fechas-pago", "economia", "Aguinaldo: cuándo se cobra y cómo calcular el monto", "Una guía práctica para trabajadores en relación de dependencia y jubilados.", "carla-benitez", 20, 41250],
  ["ola-de-calor-alerta", "sociedad", "Alerta por ola de calor: recomendaciones para las próximas 72 horas", "El servicio meteorológico prevé temperaturas superiores a los 38 grados en varias regiones.", "sofia-herrera", 1, 27300, { breaking: true }],
  ["vacaciones-turismo-record", "sociedad", "Vacaciones de verano: el turismo interno anticipa una temporada récord", "Las reservas en la costa y las sierras superan los niveles del año pasado.", "sofia-herrera", 6, 8740],
  ["clases-calendario-escolar", "sociedad", "Calendario escolar: cuándo empiezan las clases el año próximo en cada provincia", "Las fechas de inicio y receso invernal, jurisdicción por jurisdicción.", "pablo-gomez", 14, 15600],
  ["transporte-tarifas-enero", "sociedad", "Transporte público: así quedan las tarifas desde enero", "Colectivos y trenes tendrán una actualización escalonada durante el primer trimestre.", "pablo-gomez", 17, 12900],
  ["final-copa-definicion", "deportes", "Noche de final: el campeón se definió por penales en un estadio repleto", "Un partido cargado de emociones terminó con festejos en la tribuna y lágrimas en el campo.", "nicolas-farias", 4, 38900, { videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ" }],
  ["seleccion-convocatoria", "deportes", "La Selección dio a conocer la lista de convocados para los amistosos", "Hay tres caras nuevas y el regreso de un histórico tras una larga lesión.", "nicolas-farias", 8, 22100],
  ["mercado-de-pases-verano", "deportes", "Mercado de pases: todas las altas y bajas de los clubes de primera", "El repaso completo de las incorporaciones confirmadas y los rumores más fuertes.", "julieta-paz", 12, 19400],
  ["tenis-torneo-australia", "deportes", "Tenis: el equipo nacional se prepara para el primer Grand Slam del año", "Cuatro jugadores tienen asegurado su lugar en el cuadro principal.", "julieta-paz", 22, 4300, { videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ" }],
  ["cumbre-climatica-acuerdo", "mundo", "Cumbre climática: los países alcanzan un acuerdo de último momento", "El documento final fija metas de reducción de emisiones para la próxima década.", "ana-castro", 3, 11800],
  ["elecciones-europa-resultados", "mundo", "Elecciones en Europa: resultados ajustados y negociaciones para formar gobierno", "Ningún partido logró la mayoría y se anticipan semanas de conversaciones.", "ana-castro", 10, 7300],
  ["crisis-humanitaria-ayuda", "mundo", "Llega un nuevo convoy de ayuda humanitaria a la zona de conflicto", "Organismos internacionales piden un corredor seguro para la población civil.", "tomas-vidal", 15, 6900, { videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ" }],
  ["operativo-banda-detenidos", "policiales", "Desbaratan una banda dedicada a estafas virtuales: hay ocho detenidos", "La investigación comenzó tras decenas de denuncias de usuarios de billeteras digitales.", "romina-luna", 2, 16700],
  ["seguridad-camaras-ciudad", "policiales", "Instalarán 500 nuevas cámaras de seguridad en los barrios", "El plan incluye un centro de monitoreo con análisis de imágenes en tiempo real.", "romina-luna", 19, 5100],
  ["festival-verano-grilla", "espectaculos", "Festival de verano: se confirmó la grilla completa con artistas internacionales", "Serán tres noches con más de 40 bandas en cuatro escenarios.", "valentina-ruiz", 7, 21300, { videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ" }],
  ["serie-estreno-plataforma", "espectaculos", "La serie nacional más esperada ya tiene fecha de estreno", "La producción se filmó en cinco provincias y cuenta con un elenco de primeras figuras.", "valentina-ruiz", 13, 9800],
  ["inteligencia-artificial-trabajo", "tecnologia", "Inteligencia artificial: cómo está cambiando el trabajo en las oficinas", "Empresas locales cuentan qué tareas automatizaron y qué perfiles buscan.", "federico-ledesma", 6, 13400],
  ["celulares-estafas-consejos", "tecnologia", "Cinco consejos para proteger tu celular de las estafas más comunes", "Contraseñas, verificación en dos pasos y cómo reconocer mensajes falsos.", "federico-ledesma", 16, 17800],
  ["opinion-ano-politico", "politica", "Lo que deja el año político y lo que viene", "Una mirada sobre los consensos posibles y las tensiones que marcarán la agenda.", "ricardo-albornoz", 18, 6400, { opinion: true }],
  ["opinion-economia-familias", "economia", "La economía que se siente en la mesa familiar", "Más allá de los indicadores, el desafío es que la mejora llegue a los bolsillos.", "marina-quiroga", 21, 5200, { opinion: true }],
  ["opinion-ciudades-calor", "sociedad", "Ciudades que no están preparadas para el calor", "Arbolado, espacios verdes y diseño urbano: una deuda pendiente.", "esteban-moyano", 23, 3100, { opinion: true }],
];

const key = () => Math.random().toString(36).slice(2, 10);
const block = (text) => ({ _type: "block", _key: key(), style: "normal", markDefs: [], children: [{ _type: "span", _key: key(), text, marks: [] }] });

function body(title, summary) {
  return [
    block(summary),
    block("La noticia generó repercusiones inmediatas. Fuentes consultadas por este medio señalaron que los próximos días serán determinantes para conocer el alcance real de la situación."),
    block("\u201cEstamos siguiendo el tema de cerca y vamos a informar cada novedad\u201d, explicaron voceros vinculados al caso. Mientras tanto, especialistas recomendaron prudencia y consultar siempre fuentes oficiales."),
    block(`En las redes sociales, el tema se ubicó entre los más comentados de la jornada. Usuarios de distintos puntos del país compartieron opiniones y experiencias relacionadas con \u201c${title}\u201d.`),
    block("Esta es una nota de EJEMPLO cargada automáticamente. Editala o borrala desde el panel de redacción (/studio)."),
  ];
}

async function uploadImage(seed, w, h) {
  const res = await fetch(`https://picsum.photos/seed/${seed}/${w}/${h}`);
  if (!res.ok) throw new Error(`No se pudo bajar la imagen ${seed}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const asset = await client.assets.upload("image", buf, { filename: `${seed}.jpg` });
  return { _type: "image", asset: { _type: "reference", _ref: asset._id } };
}

const now = Date.now();
let tx = client.transaction();

console.log(`Subiendo ${authors.length} autores...`);
for (const [id, name, role] of authors) {
  const photo = await uploadImage(`${id}-autor`, 320, 320);
  tx = tx.createOrReplace({ _id: `author-${id}`, _type: "author", name, role, photo });
}

console.log(`Subiendo ${notes.length} notas con sus imágenes...`);
for (const [slug, section, title, summary, authorId, hoursAgo, views, extra = {}] of notes) {
  const img = await uploadImage(slug, 1600, 900);
  tx = tx.createOrReplace({
    _id: `article-${slug}`,
    _type: "article",
    title,
    slug: { _type: "slug", current: slug },
    section: { _type: "reference", _ref: `section-${section}` },
    summary,
    author: { _type: "reference", _ref: `author-${authorId}` },
    publishedAt: new Date(now - hoursAgo * 3600_000).toISOString(),
    mainImage: { ...img, alt: title, caption: "Imagen ilustrativa." },
    body: body(title, summary),
    tags: [section],
    views,
    breaking: false,
    featured: false,
    opinion: false,
    ...extra,
  });
  process.stdout.write(".");
}

await tx.commit();
console.log(`\nListo: ${authors.length} autores y ${notes.length} notas cargadas en Sanity.`);
