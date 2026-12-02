'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { track } from '@vercel/analytics';
import { adivinar, dominio, esTienda, TIENDAS, urlAmazon, type DestinoAmazon, type Tienda } from '@/catalogo/tiendas';

// The Amazon store of the reader. The server always writes amazon.com links, so the page works without
// JavaScript. In the browser it starts with the saved choice or a guess, and one choice changes every
// Amazon link on the page. Only a choice made by the reader is saved, in this browser, as a convenience.

const CLAVE = 'fbp-amazon-store';
const oyentes = new Set<() => void>();
let tienda: Tienda | null = null;

function inicial(): Tienda {
    try {
        const guardada = window.localStorage.getItem(CLAVE);
        if (esTienda(guardada)) return guardada;
    } catch {
        // storage blocked: the guess is enough
    }
    try {
        return adivinar(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.languages ?? [navigator.language]);
    } catch {
        return 'US';
    }
}

function elegir(t: Tienda) {
    tienda = t;
    try {
        window.localStorage.setItem(CLAVE, t);
    } catch {
        // storage blocked: the choice lasts while the page is open
    }
    oyentes.forEach((f) => f());
}

function suscribir(f: () => void) {
    oyentes.add(f);
    return () => {
        oyentes.delete(f);
    };
}

function useTienda(): Tienda {
    return useSyncExternalStore(suscribir, () => (tienda ??= inicial()), () => 'US');
}

/** "Amazon.com", "Amazon.co.uk"... with a capital letter. */
export function NombreTienda() {
    return <>{dominio(useTienda()).replace('amazon', 'Amazon')}</>;
}

/** A link to Amazon in the selected store. Its click is counted with the book of this page and that store. */
export function EnlaceAmazon({ destino, libro, evento, clase, children }: {
    destino: DestinoAmazon; libro: string; evento: string; clase?: string; children: ReactNode;
}) {
    const t = useTienda();
    return (
        <a
            className={clase}
            href={urlAmazon(t, destino)}
            rel="noopener"
            onClick={() => track(evento, { book: libro, store: t })}
        >
            {children}
        </a>
    );
}

/**
 * The download of the sample PDF: a direct link, no email. `archivo` is its name when a reader saves it.
 * Its click is counted with the book and the store.
 */
export function DescargarMuestra({ href, archivo, libro, clase, children }: {
    href: string; archivo: string; libro: string; clase?: string; children: ReactNode;
}) {
    const t = useTienda();
    return (
        <a className={clase} href={href} download={archivo} onClick={() => track('sample_download', { book: libro, store: t })}>
            {children}
        </a>
    );
}

/** A link to one of our social pages. Its click is counted with the book and the network. */
export function EnlaceRed({ href, libro, red }: { href: string; libro: string; red: 'Facebook' | 'Instagram' }) {
    return (
        <a href={href} rel="noopener" onClick={() => track('social_click', { book: libro, network: red.toLowerCase() })}>
            {red}
        </a>
    );
}

export function SelectorTienda() {
    const actual = useTienda();
    return (
        <fieldset className="rTienda rSoloJs" id="store" tabIndex={-1}>
            <legend>Which Amazon store do you use?</legend>
            <div className="rTiendas">
                {TIENDAS.map((t) => (
                    <label key={t.id}>
                        <input
                            type="radio"
                            name="amazon-store"
                            value={t.id}
                            checked={actual === t.id}
                            onChange={() => elegir(t.id)}
                        />
                        <span>{t.nombre}</span>
                    </label>
                ))}
            </div>
            <p role="status">
                Every Amazon link on this page opens <strong><NombreTienda /></strong>.
            </p>
        </fieldset>
    );
}
