import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { claseFuentes } from '@/sitio/fuentes';
import { DescargarRegalo } from '../../bonus/[slug]/DescargarRegalo';
import { CabeceraRegalo } from '../../bonus/[slug]/RegaloConCruces';
import { EnlaceAmazon, NombreTienda, SelectorTienda } from '../../bonus/[slug]/TiendaAmazon';
import { MOVIE_JOURNAL as M } from './movie-journal';
import '@/sitio/sitio.css';
import '../../bonus/[slug]/regalo-cruces.css';
import './movie-journal.css';

// The page printed as a QR in "Movie Journal for Couples": 1 the pages to print, 2 what is on each page (a film
// strip of the five real pages), 3 how to use them, 4 follow the author on Amazon. Same site look as the Cozy Escapes
// page (navy night, one orange, paper under a lamp) and the same parts: header, store choice, follow block, footer.
// Always in English, like the book. No link to the book on Amazon: it is not on sale yet.

/** A round passport stamp with a number, like the ones in the PDF. */
function Sello({ n }: { n: number }) {
    return (
        <span className="mjSello" aria-hidden="true">
            <span>{n}</span>
        </span>
    );
}

export function MovieJournalLanding() {
    return (
        <div className={`dA rC mj ${claseFuentes}`} lang="en">
            <noscript><style>{'.dA.rC .rSoloJs{display:none!important}'}</style></noscript>
            <a className="aSalto" href="#main">Skip to content</a>
            <CabeceraRegalo libro={M.slug} />
            <main id="main" tabIndex={-1}>
                <section className="rRegalo" aria-labelledby="mj-hojas">
                    <div className="rRegaloT">
                        <p className="rDe mjDe">
                            <span className="mjBoleto" aria-hidden="true" />
                            <span>{M.para} <strong>{M.libro}</strong></span>
                        </p>
                        <h1 id="mj-hojas">{M.encabezado}</h1>
                        <p className="rTexto">{M.texto}</p>
                        <DescargarRegalo href={M.pdf} libro={M.slug} texto="Download the PDF" archivo={M.archivo} />
                        <p className="aNota">PDF, {M.paginas} pages, {M.pesoMB} MB. Print it as many times as you like.</p>
                    </div>
                    <figure className="rLamina mjPar">
                        <div className="aCono" aria-hidden="true" />
                        <div className="mjEscena">
                            <div className="rHoja mjDetras">
                                <Image src={M.detras.src} alt={M.detras.alt} width={M.detras.w} height={M.detras.h} sizes="(max-width: 900px) 64vw, 420px" />
                            </div>
                            <div className="rHoja mjDelante">
                                <Image src={M.frente.src} alt={M.frente.alt} width={M.frente.w} height={M.frente.h} sizes="(max-width: 900px) 72vw, 470px" priority />
                            </div>
                        </div>
                        <figcaption>{M.pie}</figcaption>
                    </figure>
                    <div className="rConsejos">
                        <h2>Before you print</h2>
                        <ul>{M.consejos.map((x) => <li key={x}>{x}</li>)}</ul>
                    </div>
                </section>

                <section className="mjTira" aria-labelledby="mj-tira">
                    <header className="mjCab">
                        <p className="rAntetitulo">{M.paginas} pages</p>
                        <h2 id="mj-tira">What is on each page</h2>
                    </header>
                    <ol className="mjFotos">
                        {M.hojas.map((h) => (
                            <li key={h.pagina}>
                                <Image src={h.src} alt={h.alt} width={640} height={828} sizes="(max-width: 900px) 34vw, 200px" />
                                <div>
                                    <p className="mjNum">Page {h.pagina}</p>
                                    <h3>{h.titulo}</h3>
                                    <p className="mjT">{h.texto}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>

                <section className="mjUso" aria-labelledby="mj-uso">
                    <h2 id="mj-uso">How to use them</h2>
                    <ol className="mjPasos">
                        {M.pasos.map((p, i) => (
                            <li key={p.titulo}>
                                <Sello n={i + 1} />
                                <h3>{p.titulo}</h3>
                                <p>{p.texto}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                <SelectorTienda />

                <section className="rSeguir" aria-labelledby="r-seguir"><div className="rSeguirIn">
                    <div className="rSeguirT">
                        <h2 id="r-seguir">Follow us on Amazon.</h2>
                        <p className="rTexto">
                            Want to know about our next book? Follow Fun Books Publisher on our author page. If you get
                            marketing emails from Amazon, it can email you when we publish a new book. Amazon decides
                            when to send them, so it may not happen every time.
                        </p>
                    </div>
                    <div className="rSeguirP"><ol className="rPasos">
                        <li><Sello n={1} /><div><strong>Open our author page</strong><span>Press &quot;Open <NombreTienda /> to follow us&quot;, right after these steps.</span></div></li>
                        <li><Sello n={2} /><div><strong>Press Follow</strong><span>On our author page, find the Follow button and press it. Opening the page is not enough.</span></div></li>
                        <li><Sello n={3} /><div><strong>Sign in if Amazon asks</strong><span>You need an Amazon account to follow us.</span></div></li>
                    </ol>
                    <div className="rSeguirA">
                        <EnlaceAmazon destino={{ tipo: 'autor' }} libro={M.slug} evento="author_follow_click" clase="aBtn aBtnXL">
                            Open <NombreTienda /> to follow us
                        </EnlaceAmazon>
                        <a className="rCambiar rSoloJs" href="#store">Change store</a>
                    </div></div>
                </div></section>
            </main>
            <footer className="aGiftPie">
                <p>Fun Books Publisher LLC, Wyoming, USA. For home use with your copy of {M.libro}.</p>
                <Link href="/books">All our books</Link>
                <Link href="/contact">Contact</Link>
                <Link href="/privacy">Privacy</Link>
            </footer>
        </div>
    );
}
