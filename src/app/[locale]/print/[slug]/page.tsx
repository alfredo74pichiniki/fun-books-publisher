import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { IMPRIMIR, porNombre } from '@/catalogo/imprimir';
import { getBookBySlug } from '@/data/helpers';
import { metadatosImprimir, PaginaLibro } from '../../bonus/[slug]/PaginaLibro';
import { MEMORIA_BONUSES } from '../../bonus/[slug]/memoria-bonus';
import { MemoriaLanding } from '../../bonus/[slug]/MemoriaLanding';

// CRITICAL: printed as a QR on page 115 of the 116-page interior of "Ejercicios de Memoria para Personas Mayores
// Volumen 2" (revised by Carolina Estevez, Psy.D., Dec 2026). Same Spanish page as /bonus/ejercicios-memoria-2, which
// keeps working for the readers of the 112-page printing.
const MEMORIA_PRINT = ['ejercicios-memoria-2'];

// CRITICAL: funbookpublisher.com/print/<name> is printed in the books. Only the names in src/catalogo/imprimir.ts
// exist here; any other one gets the same "not found" page as under /bonus. No redirects: the printed address stays.
// Like /bonus: noindex (next.config.ts and below), not in the sitemap, and nothing on the site links to it.

type Props = {
    params: Promise<{ locale: string; slug: string }>;
};

export const dynamic = 'force-static';
export const dynamicParams = true;

export function generateStaticParams() {
    return [...Object.keys(IMPRIMIR), ...MEMORIA_PRINT].map((slug) => ({ slug }));
}

const libroDe = (slug: string) => getBookBySlug(porNombre(slug)?.id ?? '');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const slug = (await params).slug;
    if (MEMORIA_PRINT.includes(slug)) {
        const mm = MEMORIA_BONUSES[slug];
        return {
            title: `${mm.title} | Fun Books Publisher`,
            description: `${mm.subtitle}. Páginas para imprimir para los lectores de ${mm.book}.`,
            openGraph: { title: mm.title, description: mm.subtitle, images: [mm.cover], type: 'website' },
            robots: { index: false, follow: false },
        };
    }
    const book = libroDe(slug);
    return (book && metadatosImprimir(book)) ?? { title: 'Page not found | Fun Books Publisher' };
}

export default async function PrintPage({ params }: Props) {
    const slug = (await params).slug;
    if (MEMORIA_PRINT.includes(slug)) {
        return <MemoriaLanding bonus={MEMORIA_BONUSES[slug]} />;
    }
    const book = libroDe(slug);
    if (!book?.bonusPdf) {
        notFound();
    }
    return <PaginaLibro bookId={book.id} />;
}
