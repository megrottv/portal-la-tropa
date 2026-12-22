# La Tropa — portal de noticias

Portal de Radio La Tropa: https://portal.radiolatropa.com

Portal de noticias hecho con Next.js 16 (App Router) y Tailwind CSS 4.

## Cómo correrlo

```powershell
npm install
npm run dev
```

Abrí http://localhost:3000

## Contenido: Sanity (CMS)

Las notas se cargan desde **Sanity**, instalado desde el Marketplace de Vercel. Las claves están en `.env.local` (se traen con `vercel env pull .env.local`).

- **Panel de redacción:** http://localhost:3000/studio — ahí se crean notas, autores e imágenes.
- **Tipos de contenido:** `src/sanity/schemaTypes.ts` (Nota y Autor). La sección se elige de la lista en `src/lib/site.ts`.
- **Destacados:** en cada nota, la pestaña "Portada y destacados" permite marcar *Último momento*, *Nota principal de portada*, *Opinión*, agregar un video de YouTube y las lecturas.
- **Actualización:** el sitio vuelve a consultar Sanity cada 1 minuto aprox.
- **Notas de ejemplo:** `npm run seed` vuelve a cargar las 27 notas de muestra.
- Para que el panel funcione en cada dirección (localhost, tu dominio), agregala como *CORS origin* con credenciales en sanity.io/manage → tu proyecto → API.

## Qué incluye

- **Portada**: barra de "Último momento" con titulares en movimiento, nota principal destacada, columna "Al instante" con la hora de cada nota, "Lo más leído", bloque de videos, columnas de opinión, bloques por sección y espacios para publicidad.
- **Página de sección**: `/seccion/[slug]` (política, economía, sociedad, deportes, mundo, policiales, espectáculos, tecnología).
- **Página de nota**: `/nota/[slug]`, con volanta, bajada, autor, fecha, botones para compartir, publicidad dentro del texto, etiquetas y notas relacionadas.
- **Reproductor "En vivo"** de radio en el encabezado (configurá la URL del streaming).
- Diseño adaptado a celulares, con menú lateral.

## Dónde cambiar cada cosa

| Qué | Archivo |
| --- | --- |
| Nombre, slogan, redes, URL del streaming | `src/lib/site.ts` |
| Secciones y sus colores | `src/lib/site.ts` |
| Consultas a Sanity | `src/lib/news.ts` |
| Configuración del panel | `sanity.config.ts` |
| Colores de la marca | `src/app/globals.css` (`--brand`, `--ink`) |
| Encabezado y pie | `src/components/layout.tsx` |
| Tarjetas de notas | `src/components/cards.tsx` |

> Las notas cargadas por `npm run seed` son de ejemplo (imágenes de picsum.photos).

## Publicación

- Código: https://github.com/megrottv/portal-la-tropa
- Cada cambio que se sube a la rama `main` se publica solo en https://portal.radiolatropa.com (Vercel).
- Las notas NO necesitan publicar el sitio: se cargan en `/studio` y aparecen en ~1 minuto.
