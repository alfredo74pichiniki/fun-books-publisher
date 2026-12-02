import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BOOK_ALIASES } from '@/data/books';
import { getBookBySlugOrAlias, getBooksWithBonus } from '@/data/helpers';
import { COMPASS_GIFTS, COMPASS_SLUGS } from './compass-gifts';
import { CompassLanding } from './CompassLanding';
import { CrossOutLanding } from './CrossOutLanding';
// CRITICAL: printed as QR codes in the last page of the Cross Out the Killer books, one per book
import { CROSS_OUT_BONUSES, CROSS_OUT_SLUGS } from './cross-out-bonuses';
// CRITICAL: printed as a QR on page 109 of "Murder in Every Room" (slug keeps the old name)
import { WHO_WAS_WHERE_BONUSES, WHO_WAS_WHERE_SLUGS } from './who-was-where-bonus';
import { WhoWasWhereLanding } from './WhoWasWhereLanding';
// CRITICAL: printed as a QR on page 128 of "Nostalgia Word Search for Seniors"
import { NOSTALGIA_BONUSES, NOSTALGIA_SLUGS } from './nostalgia-bonus';
import { NostalgiaLanding } from './NostalgiaLanding';
// CRITICAL once on sale: printed as a QR near the end of the 50 States road trip workbook for kids
import { STATES_BONUSES, STATES_SLUGS } from './states-bonus';
import { StatesLanding } from './StatesLanding';
// CRITICAL once the corrected interior is on sale: printed as a QR on the last page of "Cursive Workbook for Kids Ages 8-12"
import { CURSIVE_BONUSES, CURSIVE_SLUGS } from './cursive-bonus';
import { CursiveLanding } from './CursiveLanding';
// CRITICAL once on sale: printed as a QR on page 111 of "Ejercicios de Memoria para Personas Mayores Volumen 2"
import { MEMORIA_BONUSES, MEMORIA_SLUGS } from './memoria-bonus';
import { MemoriaLanding } from './MemoriaLanding';
// CRITICAL once on sale: printed as a QR on page 112 of "Birthday Trivia for Seniors" (book 07, 1950s-1980s)
import { BIRTHDAY_TRIVIA_BONUSES, BIRTHDAY_TRIVIA_SLUGS } from './birthday-trivia-bonus';
import { BirthdayTriviaLanding } from './BirthdayTriviaLanding';
// CRITICAL once on sale: printed as a QR on page 170 of "Secret Science Agency" (book 08, logic puzzles for ages 11-14)
import { SECRET_SCIENCE_BONUSES, SECRET_SCIENCE_SLUGS } from './secret-science-agency-bonus';
import { SecretScienceLanding } from './SecretScienceLanding';
// CRITICAL once on sale: printed as a QR on the gift page of "One Clue Is a Lie", Case 1 and Case 2 (6 x 9 saga)
import { ONE_CLUE_BONUSES, ONE_CLUE_SLUGS } from './one-clue-bonus';
import { OneClueLanding } from './OneClueLanding';
// CRITICAL once on sale: printed (address and QR) on the gift page of "Logic Grid Puzzles for Adults"
import { LOGIC_GRID_BONUSES, LOGIC_GRID_SLUGS } from './logic-grid-bonus';
import { LogicGridLanding } from './LogicGridLanding';
// Every other book: the same page as /print/<name>
import { metadatosImprimir, PaginaLibro } from './PaginaLibro';

type Props = {
    params: Promise<{ locale: string; slug: string }>;
};

export const dynamic = 'force-static';
export const dynamicParams = true;

// Pre-render ALL bonus URLs: canonical IDs + old aliases printed in books
export function generateStaticParams() {
    const params: { slug: string }[] = [];

    for (const book of getBooksWithBonus()) {
        params.push({ slug: book.id });
    }

    // CRITICAL: These aliases are printed in physical books — MUST work forever
    for (const alias of Object.keys(BOOK_ALIASES)) {
        params.push({ slug: alias });
    }

    // CRITICAL: printed in the back of "How to Use a Compass for Kids", already on sale
    for (const slug of COMPASS_SLUGS) {
        params.push({ slug });
    }

    for (const slug of CROSS_OUT_SLUGS) {
        params.push({ slug });
    }

    for (const slug of WHO_WAS_WHERE_SLUGS) {
        params.push({ slug });
    }

    for (const slug of NOSTALGIA_SLUGS) {
        params.push({ slug });
    }

    for (const slug of STATES_SLUGS) {
        params.push({ slug });
    }

    for (const slug of CURSIVE_SLUGS) {
        params.push({ slug });
    }

    for (const slug of MEMORIA_SLUGS) {
        params.push({ slug });
    }

    for (const slug of BIRTHDAY_TRIVIA_SLUGS) {
        params.push({ slug });
    }

    for (const slug of SECRET_SCIENCE_SLUGS) {
        params.push({ slug });
    }

    for (const slug of ONE_CLUE_SLUGS) {
        params.push({ slug });
    }

    for (const slug of LOGIC_GRID_SLUGS) {
        params.push({ slug });
    }

    return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;

    const gift = COMPASS_GIFTS[slug];
    if (gift) {
        return {
            title: `${gift.name} | Fun Books Publisher`,
            description: gift.lede,
            openGraph: {
                title: gift.name,
                description: gift.lede,
                images: [gift.cover],
                type: 'website',
            },
            robots: { index: false, follow: false },
        };
    }

    const xo = CROSS_OUT_BONUSES[slug];
    if (xo) {
        const lede = `A bonus case, "${xo.name}", for readers of Cross Out the Killer, Book ${xo.book}.`;
        return {
            title: `Bonus Case: ${xo.name} | Fun Books Publisher`,
            description: lede,
            openGraph: {
                title: `Bonus Case: ${xo.name}`,
                description: lede,
                images: [xo.cover],
                type: 'website',
            },
            robots: { index: false, follow: false },
        };
    }

    const ww = WHO_WAS_WHERE_BONUSES[slug];
    if (ww) {
        return {
            title: `${ww.title} | Fun Books Publisher`,
            description: `${ww.subtitle}. A printable PDF for readers of Murder Mystery Word Search: Murder in Every Room.`,
            openGraph: {
                title: ww.title,
                description: ww.subtitle,
                images: [ww.cover],
                type: 'website',
            },
            robots: { index: false, follow: false },
        };
    }

    const nw = NOSTALGIA_BONUSES[slug];
    if (nw) {
        return {
            title: `${nw.title} | Fun Books Publisher`,
            description: `${nw.subtitle}. A printable PDF for readers of Nostalgia Word Search for Seniors.`,
            openGraph: {
                title: nw.title,
                description: nw.subtitle,
                images: [nw.cover],
                type: 'website',
            },
            robots: { index: false, follow: false },
        };
    }

    const sb = STATES_BONUSES[slug];
    if (sb) {
        return {
            title: `${sb.title} | Fun Books Publisher`,
            description: `${sb.subtitle}. A free printable PDF for readers of our 50 States road trip workbook for kids.`,
            openGraph: {
                title: sb.title,
                description: sb.subtitle,
                images: [sb.cover],
                type: 'website',
            },
            robots: { index: false, follow: false },
        };
    }

    const cw = CURSIVE_BONUSES[slug];
    if (cw) {
        return {
            title: `${cw.title} | Fun Books Publisher`,
            description: `${cw.subtitle}. A free printable PDF for readers of Cursive Workbook for Kids Ages 8-12.`,
            openGraph: {
                title: cw.title,
                description: cw.subtitle,
                images: [cw.cover],
                type: 'website',
            },
            robots: { index: false, follow: false },
        };
    }

    const mm = MEMORIA_BONUSES[slug];
    if (mm) {
        return {
            title: `${mm.title} | Fun Books Publisher`,
            description: `${mm.subtitle}. Páginas para imprimir para los lectores de ${mm.book}.`,
            openGraph: {
                title: mm.title,
                description: mm.subtitle,
                images: [mm.cover],
                type: 'website',
            },
            robots: { index: false, follow: false },
        };
    }

    const bt = BIRTHDAY_TRIVIA_BONUSES[slug];
    if (bt) {
        return {
            title: `${bt.title} | Fun Books Publisher`,
            description: `${bt.subtitle}. A free gift for readers of ${bt.book}.`,
            openGraph: {
                title: bt.title,
                description: bt.subtitle,
                type: 'website',
            },
            robots: { index: false, follow: false },
        };
    }

    const ss = SECRET_SCIENCE_BONUSES[slug];
    if (ss) {
        const lede = `${ss.subtitle}. A printable PDF for readers of ${ss.book}.`;
        return {
            title: `${ss.title} | Secret Science Agency | Fun Books Publisher`,
            description: lede,
            openGraph: {
                title: `${ss.title} | Secret Science Agency`,
                description: lede,
                images: [ss.bookCover ?? ss.preview],
                type: 'website',
            },
            robots: { index: false, follow: false },
        };
    }

    const lg = LOGIC_GRID_BONUSES[slug];
    if (lg) {
        const lede = `${lg.name}: ${lg.subtitle.toLowerCase()}, a free bonus for readers of ${lg.book}.`;
        return {
            title: `${lg.name} | ${lg.book} | Fun Books Publisher`,
            description: lede,
            openGraph: {
                title: lg.name,
                description: lede,
                images: [lg.cover],
                type: 'website',
            },
            robots: { index: false, follow: false },
        };
    }

    const oc = ONE_CLUE_BONUSES[slug];
    if (oc) {
        const lede = `${oc.kind ?? 'A bonus case'}, "${oc.name}: ${oc.caseTitle}", for readers of One Clue Is a Lie, Case ${oc.caseNumber}: ${oc.bookTitle}.`;
        const label = oc.kicker ? `${oc.kicker} ${oc.name}` : `Bonus Case: ${oc.name}`;
        return {
            title: `${label} | One Clue Is a Lie | Fun Books Publisher`,
            description: lede,
            openGraph: {
                title: label,
                description: lede,
                images: [oc.cover],
                type: 'website',
            },
            robots: { index: false, follow: false },
        };
    }

    const book = getBookBySlugOrAlias(slug);

    if (!book || !book.bonusPdf) {
        return { title: 'Bonus Not Found | Fun Books Publisher' };
    }

    const imprimir = metadatosImprimir(book);
    if (imprimir) {
        return imprimir;
    }

    const titulo = book.title.replace(/\s+[–—]\s+/g, ': ');
    return {
        title: `Free Bonus Pages: ${titulo} | Fun Books Publisher`,
        description: `Download your free bonus interior pages for ${titulo}.`,
        openGraph: {
            title: `Free Bonus Pages: ${titulo}`,
            description: `Download your free bonus interior pages for ${titulo}.`,
            images: [book.coverImage],
            type: 'website',
        },
        robots: { index: false, follow: false },
    };
}

export default async function BonusPage({ params }: Props) {
    const { slug } = await params;

    // The three compass gifts have their own landing and do not depend on books.ts
    const gift = COMPASS_GIFTS[slug];
    if (gift) {
        return <CompassLanding gift={gift} />;
    }

    const xoBonus = CROSS_OUT_BONUSES[slug];
    if (xoBonus) {
        return <CrossOutLanding bonus={xoBonus} />;
    }

    const wwBonus = WHO_WAS_WHERE_BONUSES[slug];
    if (wwBonus) {
        return <WhoWasWhereLanding bonus={wwBonus} />;
    }

    const nwBonus = NOSTALGIA_BONUSES[slug];
    if (nwBonus) {
        return <NostalgiaLanding bonus={nwBonus} />;
    }

    const stBonus = STATES_BONUSES[slug];
    if (stBonus) {
        return <StatesLanding bonus={stBonus} />;
    }

    const cwBonus = CURSIVE_BONUSES[slug];
    if (cwBonus) {
        return <CursiveLanding bonus={cwBonus} />;
    }

    const mmBonus = MEMORIA_BONUSES[slug];
    if (mmBonus) {
        return <MemoriaLanding bonus={mmBonus} />;
    }

    const btBonus = BIRTHDAY_TRIVIA_BONUSES[slug];
    if (btBonus) {
        return <BirthdayTriviaLanding bonus={btBonus} />;
    }

    const ssBonus = SECRET_SCIENCE_BONUSES[slug];
    if (ssBonus) {
        return <SecretScienceLanding bonus={ssBonus} />;
    }

    const lgBonus = LOGIC_GRID_BONUSES[slug];
    if (lgBonus) {
        return <LogicGridLanding bonus={lgBonus} />;
    }

    const ocBonus = ONE_CLUE_BONUSES[slug];
    if (ocBonus) {
        return <OneClueLanding bonus={ocBonus} />;
    }

    // Resolve slug directly — works with canonical IDs AND old aliases
    // NO redirects. The exact URL printed in the book stays as-is.
    const book = getBookBySlugOrAlias(slug);

    if (!book || !book.bonusPdf) {
        notFound();
    }

    return <PaginaLibro bookId={book.id} />;
}
