import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { claseFuentes } from '@/sitio/fuentes';
import { DescargarRegalo } from '../../bonus/[slug]/DescargarRegalo';
import { CabeceraRegalo } from '../../bonus/[slug]/RegaloConCruces';
import { EnlaceAmazon, NombreTienda, SelectorTienda } from '../../bonus/[slug]/TiendaAmazon';
import { MAH_JONGG as R } from './american-mah-jongg';
import '@/sitio/sitio.css';
import '../../bonus/[slug]/regalo-cruces.css';
import './american-mah-jongg.css';

// The page printed as a QR in "American Mah Jongg for Beginners": 1 the pages to print, 2 the four seats (one sheet
// each, laid out like a rack of tiles), 3 how to use them, 4 follow the author on Amazon. Same site look and parts as
// the other /print pages (navy night, one orange, paper under a lamp). Always in English, like the book.
// No link to the book on Amazon: it is not on sale yet.

/** A number on an ivory tile, the way the steps are counted at the table. */
function Ficha({ n }: { n: number }) {
    return (
        <span className="mhFicha" aria-hidden="true">
            <span>{n}</span>
        </span>
    );
}

export function MahJonggLanding() {
    return (
        <div className={`dA rC mh ${claseFuentes}`} lang="en">
            <noscript><style>{'.dA.rC .rSoloJs{display:none!important}'}</style></noscript>
            <a className="aSalto" href="#main">Skip to content</a>
            <CabeceraRegalo libro={R.slug} />
            <main id="main" tabIndex={-1}>
                <section className="rRegalo" aria-labelledby="mh-hojas">
                    <div className="rRegaloT">
                        <p className="rDe mhDe">
                            <span className="mhPieza" aria-hidden="true" />
                            <span>{R.para} <strong>{R.libro}</strong></span>
                        </p>
                        <h1 id="mh-hojas">{R.encabezado}</h1>
                        <p className="rTexto">{R.texto}</p>
                        <DescargarRegalo href={R.pdf} libro={R.slug} texto="Download the PDF" archivo={R.archivo} />
                        <p className="aNota">PDF, {R.paginas} pages, {R.pesoMB} MB. Print it as many times as you like.</p>
                    </div>
                    <figure className="rLamina mhPar">
                        <div className="aCono" aria-hidden="true" />
                        <div className="mhEscena">
                            <div className="rHoja mhDetras">
                                <Image src={R.detras.src} alt={R.detras.alt} width={R.detras.w} height={R.detras.h} sizes="(max-width: 900px) 64vw, 420px" />
                            </div>
                            <div className="rHoja mhDelante">
                                <Image src={R.frente.src} alt={R.frente.alt} width={R.frente.w} height={R.frente.h} sizes="(max-width: 900px) 72vw, 470px" priority />
                            </div>
                        </div>
                        <figcaption>{R.pie}</figcaption>
                    </figure>
                    <div className="rConsejos">
                        <h2>Before you print</h2>
                        <ul>{R.consejos.map((x) => <li key={x}>{x}</li>)}</ul>
                    </div>
                </section>

                <section className="mhAsientos" aria-labelledby="mh-asientos">
                    <header className="mhCab">
                        <p className="rAntetitulo">{R.paginas} pages, 4 seats</p>
                        <h2 id="mh-asientos">One sheet for each seat</h2>
                    </header>
                    <ol className="mhFotos">
                        {R.partes.map((h) => (
                            <li key={h.paginas}>
                                <Image src={h.src} alt={h.alt} width={640} height={828} sizes="(max-width: 900px) 34vw, 260px" />
                                <div>
                                    <p className="mhNum">{h.paginas}</p>
                                    <h3>{h.titulo}</h3>
                                    <p className="mhT">{h.texto}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>

                <section className="mhUso" aria-labelledby="mh-uso">
                    <h2 id="mh-uso">How to use them</h2>
                    <ol className="mhPasos">
                        {R.pasos.map((p, i) => (
                            <li key={p.titulo}>
                                <Ficha n={i + 1} />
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
                        <li><Ficha n={1} /><div><strong>Open our author page</strong><span>Press &quot;Open <NombreTienda /> to follow us&quot;, right after these steps.</span></div></li>
                        <li><Ficha n={2} /><div><strong>Press Follow</strong><span>On our author page, find the Follow button and press it. Opening the page is not enough.</span></div></li>
                        <li><Ficha n={3} /><div><strong>Sign in if Amazon asks</strong><span>You need an Amazon account to follow us.</span></div></li>
                    </ol>
                    <div className="rSeguirA">
                        <EnlaceAmazon destino={{ tipo: 'autor' }} libro={R.slug} evento="author_follow_click" clase="aBtn aBtnXL">
                            Open <NombreTienda /> to follow us
                        </EnlaceAmazon>
                        <a className="rCambiar rSoloJs" href="#store">Change store</a>
                    </div></div>
                </div></section>
            </main>
            <footer className="aGiftPie">
                <p>Fun Books Publisher LLC, Wyoming, USA. For home use with your copy of {R.libro}.</p>
                <Link href="/books">All our books</Link>
                <Link href="/contact">Contact</Link>
                <Link href="/privacy">Privacy</Link>
            </footer>
        </div>
    );
}
