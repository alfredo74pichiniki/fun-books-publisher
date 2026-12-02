import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { IMPRIMIR, porNombre } from '@/catalogo/imprimir';
import { getBookBySlug } from '@/data/helpers';
import { metadatosImprimir, PaginaLibro } from '../../bonus/[slug]/PaginaLibro';

// CRITICAL: funbookpublisher.com/print/<name> is printed in the books. Only the names in src/catalogo/imprimir.ts
// exist here; any other one gets the same "not found" page as under /bonus. No redirects: the printed address stays.
// Like /bonus: noindex (next.config.ts and below), not in the sitemap, and nothing on the site links to it.

type Props = {
    params: Promise<{ locale: string; slug: string }>;
};

export const dynamic = 'force-static';
export const dynamicParams = true;

export function generateStaticParams() {
    return Object.keys(IMPRIMIR).map((slug) => ({ slug }));
}

const libroDe = (slug: string) => getBookBySlug(porNombre(slug)?.id ?? '');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const book = libroDe((await params).slug);
    return (book && metadatosImprimir(book)) ?? { title: 'Page not found | Fun Books Publisher' };
}

export default async function PrintPage({ params }: Props) {
    const book = libroDe((await params).slug);
    if (!book?.bonusPdf) {
        notFound();
    }
    return <PaginaLibro bookId={book.id} />;
}
