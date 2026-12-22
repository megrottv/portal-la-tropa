// Variables que Vercel creó al instalar Sanity (ver .env.local).
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!;
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = "2026-12-01";

if (!projectId) {
  throw new Error(
    "Falta NEXT_PUBLIC_SANITY_PROJECT_ID. Ejecutá `vercel env pull .env.local` para traer las claves de Sanity.",
  );
}
