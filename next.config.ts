import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// CRITICAL: these two PDFs had another address. Readers may have saved it, so the old one always leads to the new
// file. A link that skips the page has no download name, so the file itself carries it (same as in imprimir.ts).
const PDF_MOVIDOS = [
  { antes: "/downloads/witchy-celestial-bonus-3bdc53dcbed2ba1e.pdf", ahora: "/downloads/witchy-celestial-3bdc53dcbed2ba1e.pdf", archivo: "witchy-celestial.pdf" },
  { antes: "/downloads/spooky-kawaii-bonus-e13a7779d47a8ea4.pdf", ahora: "/downloads/spooky-kawaii-e13a7779d47a8ea4.pdf", archivo: "spooky-kawaii.pdf" },
];

const nextConfig: NextConfig = {
  async redirects() {
    return PDF_MOVIDOS.map((p) => ({ source: p.antes, destination: p.ahora, permanent: true }));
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
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Amazon's cover of a book that has no sharp file in /public/portadas yet (catalog, src/catalogo).
    remotePatterns: [{ protocol: "https", hostname: "m.media-amazon.com", pathname: "/images/I/**" }],
  },
};

export default withNextIntl(nextConfig);
