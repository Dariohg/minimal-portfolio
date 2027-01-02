// URL pública del sitio para metadatos, sitemap y robots. Con dominio propio se define
// NEXT_PUBLIC_SITE_URL en Vercel; mientras, se usa el dominio de producción que da Vercel
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')

/** El dominio sin protocolo, para mostrarlo (p. ej. en la imagen para compartir) */
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '')
