import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// CRITICAL: these PDFs had another address. Readers may have saved it, so the old one always leads to the new
// file. A link that skips the page has no download name, so the file itself carries it (same as in imprimir.ts).
const PDF_MOVIDOS = [
  { antes: "/downloads/witchy-celestial-bonus-3bdc53dcbed2ba1e.pdf", ahora: "/downloads/witchy-celestial-3bdc53dcbed2ba1e.pdf", archivo: "witchy-celestial.pdf" },
  { antes: "/downloads/spooky-kawaii-bonus-e13a7779d47a8ea4.pdf", ahora: "/downloads/spooky-kawaii-e13a7779d47a8ea4.pdf", archivo: "spooky-kawaii.pdf" },
  { antes: "/downloads/ocean-fantasy-bonus-9b9e12c7f65bcf62.pdf", ahora: "/downloads/ocean-fantasy-9b9e12c7f65bcf62.pdf", archivo: "ocean-fantasy-activity-pack.pdf" },
  { antes: "/downloads/ejercicios-memoria-2-regalo-37d8eba0a6cf8e3c.pdf", ahora: "/downloads/ejercicios-memoria-2-28ef611b13dc1719.pdf", archivo: "ejercicios-memoria-2-para-imprimir.pdf" },
  { antes: "/downloads/ejercicios-memoria-regalo-250f5af46e557380.pdf", ahora: "/downloads/ejercicios-memoria-250f5af46e557380.pdf", archivo: "ejercicios-memoria-para-imprimir.pdf" },
];

// Vercel sends every static file with its own name (with the random part) in Content-Disposition, and that name wins
// over the download attribute of the link. These PDFs are saved with a plain name instead (same names as imprimir.ts).
const NOMBRE_AL_GUARDAR = [
  { pdf: "/downloads/cozy-escapes-15a35579cfea3392.pdf", archivo: "cozy-escapes.pdf" },
  { pdf: "/downloads/animal-collection-ca772f0f5c7e7224.pdf", archivo: "animal-collection.pdf" },
  { pdf: "/downloads/botanicals-45f67d638578a68a.pdf", archivo: "botanicals.pdf" },
  { pdf: "/downloads/cottagecore-homestead-59b809dbebd1c6bb.pdf", archivo: "cottagecore-homestead.pdf" },
  { pdf: "/downloads/power-of-black-and-white-c136e2d14f94e24d.pdf", archivo: "black-and-white-art-therapy.pdf" },
  { pdf: "/downloads/monochrome-mandala-60942847bc43c05e.pdf", archivo: "monochrome-mandala.pdf" },
  { pdf: "/downloads/cozy-escapes-mysteries-sample-d5ce6f87b062ecb0.pdf", archivo: "cozy-escapes-mysteries-sample.pdf" },
  // The Empty Nail: the same name as the download attribute of its link. A quoted filename may hold spaces (RFC 6266).
  { pdf: "/downloads/the-empty-nail-58c2416f94f3ecd9.pdf", archivo: "The Empty Nail.pdf" },
  // Movie Journal for Couples (/print/movie-journal-for-couples): same name as the download attribute of its link.
  { pdf: "/downloads/movie-journal-for-couples-8e09d2b1b4ae1519.pdf", archivo: "movie-journal-for-couples-stamps-and-tabs.pdf" },
  // The Red Pen Report (/print/red-pen-report): same name as the download attribute of its link.
  { pdf: "/downloads/red-pen-report-4c2a611fbf710907.pdf", archivo: "the-red-pen-report.pdf" },
  // American Mahjong for Beginners (/print/american-mah-jongg): same name as the download attribute of its link.
  { pdf: "/downloads/american-mah-jongg-1537f8d87471a4bd.pdf", archivo: "american-mahjong-game-night-pages.pdf" },
];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      ...PDF_MOVIDOS.map((p) => ({ source: p.antes, destination: p.ahora, permanent: true })),
      // American Mahjong for Beginners: the title spells "Mahjong", so a reader who types it that way lands on the printed address.
      { source: "/print/american-mahjong", destination: "/print/american-mah-jongg", permanent: true },
      { source: "/es/print/american-mahjong", destination: "/es/print/american-mah-jongg", permanent: true },
    ];
  },
  // Gift pages (/bonus, /print) and their PDFs are for readers who have the book (the address is printed inside it).
  // Nothing on the site links to them, and search engines are told not to list them.
  async headers() {
    const fuera = [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }];
    return [
      { source: "/bonus/:path*", headers: fuera },
      { source: "/es/bonus/:path*", headers: fuera },
      { source: "/print/:path*", headers: fuera },
      { source: "/es/print/:path*", headers: fuera },
      { source: "/downloads/:path*", headers: fuera },
      { source: "/empty-nail", headers: fuera },
      { source: "/es/empty-nail", headers: fuera },
      ...PDF_MOVIDOS.map((p) => ({
        source: p.ahora,
        headers: [{ key: "Content-Disposition", value: `inline; filename="${p.archivo}"` }],
      })),
      ...NOMBRE_AL_GUARDAR.map((p) => ({
        source: p.pdf,
        headers: [{ key: "Content-Disposition", value: `inline; filename="${p.archivo}"` }],
      })),
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Amazon's cover of a book that has no sharp file in /public/portadas yet (catalog, src/catalogo).
    remotePatterns: [{ protocol: "https", hostname: "m.media-amazon.com", pathname: "/images/I/**" }],
  },
};

export default withNextIntl(nextConfig);
