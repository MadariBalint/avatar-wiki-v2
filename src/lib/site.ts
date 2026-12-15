/** Public origin of the site. On Vercel the production domain is provided automatically. */
export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://avatar-wiki-v2-gamma.vercel.app";
