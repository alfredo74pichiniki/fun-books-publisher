import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { cargarCatalogo } from '@/catalogo/cargar';
import { libroDe, type Cruce } from '@/catalogo/cruces';
import { imprimirDe } from '@/catalogo/imprimir';
import { getBookBySlug } from '@/data/helpers';
import { claseFuentes } from '@/sitio/fuentes';
import { Libro3d } from '@/sitio/Libro';
import { textos } from '@/sitio/textos';
import { DescargarRegalo } from './DescargarRegalo';
import type { ContenidoRegalo, Marca } from './regalo-contenido';
import { DescargarMuestra, EnlaceAmazon, EnlaceRed, NombreTienda, SelectorTienda } from './TiendaAmazon';
import { Tinta } from './Tinta';
import '@/sitio/sitio.css';
import './regalo-cruces.css';

// The gift page of a book with an active entry in src/catalogo/cruces.ts, "one black pen":
// 1 the gift, 2 the next book, 3 follow the author, 4 a sample of another book.
// What belongs to one book is in regalo-contenido.ts; here there is only what every page shares.
// No words here or there promise a gift or a reward (src/catalogo/promesas.ts).
// Nothing here depends on anything else on the page. Always in English: the printed books are.
// The address, the PDF and the 'bonus_download' event of the gift are the same as in BonusLanding.

// Same links as src/sitio/Marco.tsx, without Pinterest.
const REDES = [
    { red: 'Facebook', href: 'https://www.facebook.com/funbookspublisher1/' },
    { red: 'Instagram', href: 'https://instagram.com/funbooks_publisher' },
] as const;

/** Words with a hyphen (5-page, fine-tipped) and number ranges (3 to 101) never break at the end of a line. */
function sinPartir(texto: string): ReactNode {
    return texto.split(/([A-Za-z0-9]+-[A-Za-z]+|[0-9]+ to [0-9]+)/).map((t, i) => (i % 2 ? <span key={i} className="rJunto">{t}</span> : t));
}

const TRAZOS: Record<Marca['trazo'], ReactNode> = {
    punto: <circle cx="20" cy="20" r="3.4" />,
    sube: <path d="M4 36 36 4" />,
    baja: <path d="m4 4 32 32" />,
    cruz: <path d="m4 4 32 32M4 36 36 4" />,
    asterisco: <path d="m4 4 32 32M4 36 36 4M20 2v36M2 20h36" />,
    lleno: <rect x="1" y="1" width="38" height="38" />,
};

/** The marks of a color by number book, each one in a square with its four corner dots. */
function Marcas({ titulo, lista }: { titulo: string; lista: Marca[] }) {
    return (
        <ol className="rMarcas" aria-label={titulo}>
            {lista.map((m) => (
                <li key={m.trazo}>
                    <svg viewBox="-3 -3 46 46" role="img" aria-label={m.nombre}>
                        {[[0, 0], [40, 0], [0, 40], [40, 40]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" />)}
                        {TRAZOS[m.trazo]}
                    </svg>
                </li>
            ))}
        </ol>
    );
}

export function CabeceraRegalo({ libro }: { libro: string }) {
    // A copy of the site header with one change: its Amazon button follows the store of the reader and is counted.
    const t = textos('en');
    return (
        <header className="aCab">
            <Link className="aMarca" href="/" aria-label={t.inicio}>
                <span className="aPlaca"><Image src="/logo.png" alt="" width={56} height={56} loading="eager" fetchPriority="low" /></span>
                <span className="aMarcaT">Fun Books Publisher</span>
            </Link>
            <nav aria-label={t.menu} className="aNav">
                <Link href="/books">{t.libros}</Link>
                <Link href="/about">{t.sobre}</Link>
                <Link href="/" locale="es" lang="es" className="aIdioma">{t.otroIdioma}</Link>
            </nav>
            <EnlaceAmazon destino={{ tipo: 'autor' }} libro={libro} evento="author_page_header_click" clase="aBtn aBtnL aBtnS aCabBtn">{t.tienda}</EnlaceAmazon>
        </header>
    );
}

/**
 * The largest thing on the first screen: one image, asked for before the rest. Its sizes are made beforehand
 * (scripts/muestra_cbn.py), so they are lighter than the optimizer's and nobody waits while one is made.
 */
function Lamina({ base, anchos, w, h, alt }: ContenidoRegalo['lamina']) {
    const juego = anchos.map((a) => `${base}-${a}.avif ${a}w`).join(', ');
    const ancho = '(max-width: 660px) 70vw, 466px';
    preload(`${base}-${anchos[1]}.avif`, { as: 'image', type: 'image/avif', imageSrcSet: juego, imageSizes: ancho, fetchPriority: 'high' });
    return (
        <picture>
            <source type="image/avif" srcSet={juego} sizes={ancho} />
            <img src={`${base}-1080.webp`} alt={alt} width={w} height={h} fetchPriority="high" />
        </picture>
    );
}

const CambiarTienda = () => <a className="rCambiar rSoloJs" href="#store">Change store</a>;

export async function RegaloConCruces({ bookId, cruce, contenido: k }: {
    bookId: string; cruce: Cruce; contenido: ContenidoRegalo;
}) {
    const book = getBookBySlug(bookId)!;
    const c = await cargarCatalogo();
    const propio = c.libros.find((l) => l.asin === cruce.asin);
    const siguiente = k.siguiente && libroDe(c, cruce.siguiente);
    const deMuestra = k.muestra && libroDe(c, cruce.muestra);
    const pdfMuestra = cruce.muestra.tipo === 'libro' ? cruce.muestra.pdf : undefined;

    return (
        <div className={`dA rC ${claseFuentes}`} lang="en">
            <noscript><style>{'.dA.rC .rSoloJs{display:none!important}'}</style></noscript>
            <a className="aSalto" href="#main">Skip to content</a>
            <CabeceraRegalo libro={bookId} />
            <main id="main" tabIndex={-1}>
                <section className="rRegalo" aria-labelledby="r-regalo">
                    <div className="rRegaloT">
                        <p className="rDe">
                            <Image src={propio?.img.src ?? book.coverImage} alt="" width={propio?.img.w ?? 760} height={propio?.img.h ?? 984} sizes="58px" loading="eager" fetchPriority="low" />
                            <span>For readers of <strong>{k.nombre}</strong></span>
                        </p>
                        <h1 id="r-regalo">{k.titulo}</h1>
                        <p className="rTexto">{k.texto}</p>
                        <DescargarRegalo href={book.bonusPdf!} libro={book.id} texto="Download the PDF" archivo={imprimirDe(book.id)?.archivo} />
                        <p className="aNota">{k.pesoMB} MB, so it downloads best on Wi-Fi.</p>
                    </div>
                    <figure className="rLamina">
                        <div className="aCono" aria-hidden="true" />
                        <div className="rHoja"><Lamina {...k.lamina} /></div>
                        <figcaption>{k.pie}</figcaption>
                    </figure>
                    <div className="rConsejos">
                        <h2>Before you print</h2>
                        <ul>{k.consejos.map((x) => <li key={x}>{sinPartir(x)}</li>)}</ul>
                    </div>
                </section>

                <SelectorTienda />

                {siguiente && k.siguiente && (
                    <section className="rSiguiente" aria-labelledby="r-siguiente">
                        <div className="rSigT">
                            <p className="rAntetitulo">Your next book</p>
                            <h2 id="r-siguiente">{siguiente.nombre}</h2>
                            <p className="rTexto">{k.siguiente.frase}</p>
                            <p className="rReconocer">
                                On Amazon it is called <strong>{siguiente.corto}</strong>. {k.siguiente.reconocer}
                            </p>
                            <EnlaceAmazon destino={{ tipo: 'libro', asin: siguiente.asin }} libro={bookId} evento="next_book_click" clase="aBtn rBtn">
                                See it on&nbsp;<NombreTienda />
                            </EnlaceAmazon>
                        </div>
                        <div className="rSigV">
                            <div className="rEscena">
                                <div className="rHoja rHojaTras"><Tinta pareja={k.siguiente.pareja} sizes="(max-width: 900px) 56vw, 400px" /></div>
                                <Libro3d libro={siguiente} alt={`Cover of ${siguiente.nombre}`} clase="rLibro" sizes="(max-width: 900px) 58vw, 400px" />
                            </div>
                            <div className="aBalda" aria-hidden="true" />
                        </div>
                    </section>
                )}

                <section className="rSeguir" aria-labelledby="r-seguir"><div className="rSeguirIn">
                    <div className="rSeguirT">
                        <h2 id="r-seguir">Follow us on Amazon.</h2>
                        <p className="rTexto">
                            Want to know when our next book is out? Follow Fun Books Publisher. If you get marketing emails
                            from Amazon, it can email you when we publish a new book. Amazon decides when to send them, so
                            it may not happen every time.
                        </p>
                    </div>
                    <div className="rSeguirP"><ol className="rPasos">
                        <li><span className="rCelda" aria-hidden="true">1</span><div><strong>Open our author page</strong><span>Press &quot;Open <NombreTienda /> to follow us&quot;, right after these steps.</span></div></li>
                        <li><span className="rCelda" aria-hidden="true">2</span><div><strong>Press Follow</strong><span>On our author page, find the Follow button and press it. Opening the page is not enough.</span></div></li>
                        <li><span className="rCelda" aria-hidden="true">3</span><div><strong>Sign in if Amazon asks</strong><span>You need an Amazon account to follow us.</span></div></li>
                    </ol>
                    <div className="rSeguirA">
                        <EnlaceAmazon destino={{ tipo: 'autor' }} libro={bookId} evento="author_follow_click" clase="aBtn aBtnXL">
                            Open <NombreTienda /> to follow us
                        </EnlaceAmazon>
                        <CambiarTienda />
                    </div></div>
                    <p className="rRedes">
                        <span>Also on</span>
                        {REDES.map((r) => <EnlaceRed key={r.red} href={r.href} red={r.red} libro={bookId} />)}
                    </p>
                </div></section>

                {deMuestra && pdfMuestra && k.muestra && (
                    <section className="rMuestra" aria-labelledby="r-muestra">
                        <div className="rMuestraIn">
                            <header>
                                <p className="rAntetitulo">A sample of another book</p>
                                <h2 id="r-muestra">{k.muestra.titulo}</h2>
                                <p className="rTexto">{k.muestra.texto}</p>
                                {k.muestra.marcas && <Marcas {...k.muestra.marcas} />}
                            </header>
                            <div className="rHoja rPuzzle">
                                <Tinta pareja={k.muestra.pareja} sizes="(max-width: 900px) 86vw, 560px" deslizar={k.muestra.deslizar} />
                            </div>
                            <div className="rBajar">
                                <h3>{sinPartir(`Print the ${k.muestra.paginas}-page sample`)}</h3>
                                <ul>{k.muestra.dentro.map((x) => <li key={x}>{sinPartir(x)}</li>)}</ul>
                                <p className="rAviso">{sinPartir(k.muestra.aviso)}</p>
                                <DescargarMuestra href={pdfMuestra} archivo={k.muestra.archivo} libro={bookId} clase="aBtn rBtn rBtnTinta">
                                    Download the sample
                                </DescargarMuestra>
                                <p className="rNota">PDF, {k.muestra.pesoMB} MB. No sign-up, no email.</p>
                            </div>
                            <ul className="rHojas">
                                {k.muestra.hojas.map((h) => (
                                    <li key={h.src}>
                                        <figure>
                                            <Image src={h.src} alt={h.alt} width={h.w} height={h.h} sizes="(max-width: 900px) 42vw, 260px" />
                                            <figcaption>{h.pie}</figcaption>
                                        </figure>
                                    </li>
                                ))}
                            </ul>
                            <div className="rLibroMuestra">
                                <Image src={deMuestra.img.src} alt={`Cover of ${deMuestra.nombre}`} width={deMuestra.img.w} height={deMuestra.img.h} sizes="(max-width: 900px) 40vw, 190px" />
                                <div>
                                    <h3>{deMuestra.nombre}</h3>
                                    <p>{k.muestra.libro} On Amazon it is called <strong>{deMuestra.corto}</strong>.</p>
                                    <EnlaceAmazon destino={{ tipo: 'libro', asin: deMuestra.asin }} libro={bookId} evento="sample_book_click" clase="aBtn rBtn rBtnPapel">
                                        See the book on&nbsp;<NombreTienda />
                                    </EnlaceAmazon>
                                </div>
                            </div>
                        </div>
                    </section>
                )}
            </main>
            <footer className="aGiftPie">
                <p>Fun Books Publisher LLC, Wyoming, USA. Our books are printed and sold by Amazon.</p>
                <Link href="/books">All our books</Link>
                <Link href="/contact">Contact</Link>
                <Link href="/privacy">Privacy</Link>
            </footer>
        </div>
    );
}
