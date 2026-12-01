import type { Metadata } from 'next';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { claseFuentes } from '@/sitio/fuentes';
import { textos } from '@/sitio/textos';
import { Enlace, Tiendas } from './Enlaces';
import { Pared } from './Pared';
import '@/sitio/sitio.css';
import './empty-nail.css';

// CRITICAL once on sale: funbookpublisher.com/empty-nail is printed (address and QR) on page 256 of
// "Escape Room Puzzle Book for Adults: Logic Grids Save the Show". THE ADDRESS IS PERMANENT. Do not rename it.
// Not under /bonus on purpose: KDP says that "promises of gifts or rewards are never allowed" (G202018960), so no word
// on this page or in its address promises anything, and nothing here depends on anything else.
// For readers of the book only: noindex (next.config.ts and below), not in the sitemap, nothing on the site links here,
// and the PDF has a random suffix. No email and no form. Always in English: the printed book is.

const PDF = '/downloads/the-empty-nail-58c2416f94f3ecd9.pdf';
const LIBRO = 'Escape Room Puzzle Book for Adults: Logic Grids Save the Show';
const TITULO = 'The Empty Nail';
const RESUMEN = `A separate story for readers of ${LIBRO}.`;
const VISTA = { title: TITULO, description: RESUMEN, images: ['/covers/escape-room-theater/cover.webp'] };

export const dynamic = 'force-static';

export const metadata: Metadata = {
    title: `${TITULO} | Fun Books Publisher`,
    description: RESUMEN,
    openGraph: { ...VISTA, type: 'website' },
    twitter: { ...VISTA, card: 'summary' },
    robots: { index: false, follow: false },
};

/** The site header with one change: its Amazon button is counted, and only outlined so the download comes first. */
function CabeceraNail() {
    const t = textos('en');
    return (
        <header className="aCab">
            <Link className="aMarca" href="/" aria-label={t.inicio}>
                <span className="aPlaca"><Image src="/logo.png" alt="" width={56} height={56} priority /></span>
                <span className="aMarcaT">Fun Books Publisher</span>
            </Link>
            <nav aria-label={t.menu} className="aNav">
                <Link href="/books">{t.libros}</Link>
                <Link href="/about">{t.sobre}</Link>
                <Link href="/" locale="es" lang="es" className="aIdioma">{t.otroIdioma}</Link>
            </nav>
            <Enlace href="https://www.amazon.com/stores/author/B0DWTVSDXB" clase="aBtn aBtnL aBtnS aCabBtn" evento="author_page_header_click" tienda="US">
                {t.tienda}
            </Enlace>
        </header>
    );
}

export default function EmptyNailPage() {
    return (
        <div className={`dA eN ${claseFuentes}`} lang="en">
            <a className="aSalto" href="#main">Skip to content</a>
            <CabeceraNail />
            <main id="main" tabIndex={-1}>
                <section className="eHero" aria-labelledby="e-titulo">
                    <div className="eHeroT">
                        <p className="eDe">
                            <Image src="/covers/escape-room-theater/cover.webp" alt="" width={900} height={1165} sizes="74px" />
                            <span>For readers of <strong>{LIBRO}</strong></span>
                        </p>
                        <h1 id="e-titulo">{TITULO}</h1>
                        <p className="eTexto">
                            Back in the Portrait Gallery, the nail is still in the wall, and a separate story begins there.
                            Read it after the last page of the book.
                        </p>
                        <p className="eTexto">
                            It has its own puzzles and its own ending. You do not need it to open any door or to follow
                            the story in the book.
                        </p>
                        <Enlace href={PDF} clase="aBtn aBtnXL" evento="bonus_download" descarga="The Empty Nail.pdf">
                            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                                <path d="M12 3v12m0 0 5-5m-5 5-5-5M4 20h16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            Download the PDF
                        </Enlace>
                        <p className="aNota">12 pages, 0.5 MB. No sign-up, no email.</p>
                    </div>
                    <div className="ePared"><Pared /></div>
                </section>

                <section className="eNecesitas" aria-labelledby="e-necesitas">
                    <h2 id="e-necesitas">What you need</h2>
                    <ul>
                        <li>Your book, with Rooms 1 to 35 solved</li>
                        <li>A pencil and some paper</li>
                        <li>A screen to read it on. If you want to write on the pages, print pages 4, 5, 7, and 8.</li>
                    </ul>
                </section>

                <section className="eSiguiente" aria-labelledby="e-siguiente">
                    <div className="eSigV">
                        <span className="aLibroW eLibro">
                            <span className="aLibro" style={{ aspectRatio: '1106 / 1431' }}>
                                <Image src="/covers/logic-grid/cover.webp" alt="Cover of Logic Grid Puzzles for Adults" width={1106} height={1431} sizes="(max-width: 900px) 62vw, 360px" />
                            </span>
                        </span>
                        <div className="aBalda" aria-hidden="true" />
                    </div>
                    <div className="eSigT">
                        <p className="eAntetitulo">Your next book</p>
                        <h2 id="e-siguiente">Logic Grid Puzzles for Adults</h2>
                        <p className="eTexto">
                            More grids, one at a time. This book has 100 separate logic grid puzzles, from easy to
                            medium, so you can start with any of them. Each one has three hints and a step-by-step solution.
                        </p>
                        <p className="eDato">
                            On Amazon, look for <strong>Logic Grid Puzzles for Adults: Easy Brain Games, Zero Guessing</strong>.
                        </p>
                        <Tiendas destino="dp/B0HT261DTH" evento="next_book_click" clase="aBtn" texto="See it on Amazon.com" que="See the book" />
                    </div>
                </section>

                <section className="eSeguir" aria-labelledby="e-seguir">
                    <div className="eSeguirIn">
                        <div>
                            <h2 id="e-seguir">Follow us on Amazon.</h2>
                            <p className="eTexto">
                                Want to know when our next book is out? Follow Fun Books Publisher. If you get marketing
                                emails from Amazon, it can email you when we publish a new book. Amazon decides when to
                                send them, so it may not happen every time.
                            </p>
                        </div>
                        <div>
                            <ol className="ePasos">
                                <li><span aria-hidden="true">1</span><p><strong>Open our author page</strong> Use the button for your Amazon store.</p></li>
                                <li><span aria-hidden="true">2</span><p><strong>Press Follow</strong> Find the Follow button and press it. Opening the page is not enough.</p></li>
                                <li><span aria-hidden="true">3</span><p><strong>Sign in if Amazon asks</strong> You need an Amazon account to follow us.</p></li>
                            </ol>
                            <Tiendas destino="stores/author/B0DWTVSDXB" evento="author_follow_click" clase="aBtn aBtnXL" texto="Open Amazon.com to follow us" que="Follow us" />
                        </div>
                    </div>
                </section>
            </main>
            <footer className="aGiftPie">
                <p>
                    Fun Books Publisher LLC, Wyoming, USA. Our books are printed and sold by Amazon. We count how many
                    times the download button and the Amazon links on this page are pressed, and which Amazon store the
                    links open, without knowing who presses them.
                </p>
                <Link href="/books">All our books</Link>
                <Link href="/contact">Contact</Link>
                <Link href="/privacy">Privacy</Link>
            </footer>
        </div>
    );
}
