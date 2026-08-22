import { EXERCISES } from "../../lib/daily-challenge";
import { locations, services } from "../site-data";

const origin = "https://letschatenglish.net";

export function GET() {
  const paths = [
    "",
    "/daily-challenge",
    "/exercises",
    "/games",
    "/listening-practice",
    "/pronunciation-practice",
    "/resources",
    "/pdfs",
    ...services.map(({ slug }) => `/${slug}`),
    ...locations.map(({ slug }) => `/${slug}`),
    ...EXERCISES.map(({ slug }) => `/exercises/${slug}`),
  ];
  const urls = paths.map((path) => `<url><loc>${origin}${path}/</loc></url>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
