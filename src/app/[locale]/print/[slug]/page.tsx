import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { IMPRIMIR, porNombre } from '@/catalogo/imprimir';
import { getBookBySlug } from '@/data/helpers';
import { metadatosImprimir, PaginaLibro } from '../../bonus/[slug]/PaginaLibro';
import { MEMORIA_BONUSES } from '../../bonus/[slug]/memoria-bonus';
import { MemoriaLanding } from '../../bonus/[slug]/MemoriaLanding';
import { MOVIE_JOURNAL } from './movie-journal';
import { MovieJournalLanding } from './MovieJournalLanding';
import { RED_PEN } from './red-pen-report';
import { RedPenLanding } from './RedPenLanding';
import { MAH_JONGG } from './american-mah-jongg';
import { MahJonggLanding } from './MahJonggLanding';

// CRITICAL: printed as a QR on page 115 of the 116-page interior of "Ejercicios de Memoria para Personas Mayores
// Volumen 2" (revised by Carolina Estevez, Psy.D., Dec 2026). Same Spanish page as /bonus/ejercicios-memoria-2, which
// keeps working for the readers of the 112-page printing.
const MEMORIA_PRINT = ['ejercicios-memoria-2'];

// CRITICAL: printed as a QR on page 127 of "Movie Journal for Couples" (Dec 2026). Only under /print, no /bonus page.
const PELICULAS = MOVIE_JOURNAL.slug;

// CRITICAL: printed as a QR on page 189 of "Vocabulary Builder and Grammar Workbook for Teens" (Dec 2026). Only under
// /print, no /bonus page.
const RED_PEN_SLUG = RED_PEN.slug;

// CRITICAL: printed as a QR at the end of "American Mah Jongg for Beginners" (Dec 2026). Only under /print, no /bonus
// page.
const MAH_JONGG_SLUG = MAH_JONGG.slug;

// CRITICAL: funbookpublisher.com/print/<name> is printed in the books. Only the names in src/catalogo/imprimir.ts
// exist here; any other one gets the same "not found" page as under /bonus. No redirects: the printed address stays.
// Like /bonus: noindex (next.config.ts and below), not in the sitemap, and nothing on the site links to it.

type Props = {
    params: Promise<{ locale: string; slug: string }>;
};

export const dynamic = 'force-static';
export const dynamicParams = true;

export function generateStaticParams() {
    return [...Object.keys(IMPRIMIR), ...MEMORIA_PRINT, PELICULAS, RED_PEN_SLUG, MAH_JONGG_SLUG].map((slug) => ({ slug }));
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
    if (slug === PELICULAS) {
        const M = MOVIE_JOURNAL;
        const vista = { title: M.metaTitulo, description: M.metaDescripcion, images: [M.frente.src] };
        return {
            title: `${M.metaTitulo} | Fun Books Publisher`,
            description: M.metaDescripcion,
            openGraph: { ...vista, type: 'website' },
            twitter: { ...vista, card: 'summary' },
            robots: { index: false, follow: false },
        };
    }
    if (slug === RED_PEN_SLUG) {
        const R = RED_PEN;
        const vista = { title: R.metaTitulo, description: R.metaDescripcion, images: [R.frente.src] };
        return {
            title: `${R.metaTitulo} | Fun Books Publisher`,
            description: R.metaDescripcion,
            openGraph: { ...vista, type: 'website' },
            twitter: { ...vista, card: 'summary' },
            robots: { index: false, follow: false },
        };
    }
    if (slug === MAH_JONGG_SLUG) {
        const J = MAH_JONGG;
        const vista = { title: J.metaTitulo, description: J.metaDescripcion, images: [J.frente.src] };
        return {
            title: `${J.metaTitulo} | Fun Books Publisher`,
            description: J.metaDescripcion,
            openGraph: { ...vista, type: 'website' },
            twitter: { ...vista, card: 'summary' },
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
    if (slug === PELICULAS) {
        return <MovieJournalLanding />;
    }
    if (slug === RED_PEN_SLUG) {
        return <RedPenLanding />;
    }
    if (slug === MAH_JONGG_SLUG) {
        return <MahJonggLanding />;
    }
    const book = libroDe(slug);
    if (!book?.bonusPdf) {
        notFound();
    }
    return <PaginaLibro bookId={book.id} />;
}
