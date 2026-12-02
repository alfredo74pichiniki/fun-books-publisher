import type { Metadata } from 'next';
import { cruceDe } from '@/catalogo/cruces';
import { imprimirDe, textosImprimir } from '@/catalogo/imprimir';
import { paginaPropia } from '@/catalogo/paginas-propias';
import type { Book } from '@/data/books';
import { BonusLanding } from './BonusLanding';
// The pages with an active entry in src/catalogo/cruces.ts (next book, follow, sample)
import { CONTENIDO } from './regalo-contenido';
import { RegaloConCruces } from './RegaloConCruces';

// The page of a book whose PDF is in books.ts. /bonus/<name> and /print/<name> both show this one.

export function PaginaLibro({ bookId }: { bookId: string }) {
    const cruce = cruceDe(bookId);
    if (cruce && Object.hasOwn(CONTENIDO, bookId)) {
        return <RegaloConCruces bookId={bookId} cruce={cruce} contenido={CONTENIDO[bookId]} />;
    }
    return <BonusLanding bookId={bookId} />;
}

/** Title and link preview of the books in src/catalogo/imprimir.ts and paginas-propias.ts. Undefined for any other book. */
export function metadatosImprimir(book: Book): Metadata | undefined {
    const titulo = book.title.replace(/\s+[–—]\s+/g, ': ');
    const x = imprimirDe(book.id);
    const t = x ? textosImprimir(x, titulo) : paginaPropia(book.id, titulo);
    if (!t) return undefined;
    const vista = { title: t.metaTitulo, description: t.metaDescripcion, images: [book.coverImage] };
    return {
        title: `${t.metaTitulo} | Fun Books Publisher`,
        description: t.metaDescripcion,
        openGraph: { ...vista, type: 'website' },
        twitter: { ...vista, card: 'summary_large_image' },
        robots: { index: false, follow: false },
    };
}
