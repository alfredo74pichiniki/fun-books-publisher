'use client';

import type { ReactNode } from 'react';
import { track } from '@vercel/analytics';

// Plain links that also count their click. They work without JavaScript, and nothing is stored in the browser.

const LIBRO = 'escape-room-theater';

export function Enlace({ href, clase, evento, tienda, descarga, children }: {
    href: string; clase?: string; evento: string; tienda?: string; descarga?: string; children: ReactNode;
}) {
    return (
        <a
            className={clase}
            href={href}
            download={descarga}
            rel={descarga ? undefined : 'noopener'}
            onClick={() => track(evento, tienda ? { book: LIBRO, store: tienda } : { book: LIBRO })}
        >
            {children}
        </a>
    );
}

// The other stores where our readers buy. The author page was opened in all of them on 1 dec 2026.
const OTRAS = [
    { id: 'UK', nombre: 'UK', tld: 'co.uk' },
    { id: 'CA', nombre: 'Canada', tld: 'ca' },
    { id: 'AU', nombre: 'Australia', tld: 'com.au' },
];

export function Tiendas({ destino, evento, clase, texto, que }: {
    destino: string; evento: string; clase: string; texto: string; que: string;
}) {
    return (
        <div className="eTiendas">
            <Enlace href={`https://www.amazon.com/${destino}`} clase={clase} evento={evento} tienda="US">{texto}</Enlace>
            <span className="eOtras" aria-hidden="true">Other stores:</span>
            <ul aria-label={`${que}: other Amazon stores`}>
                {OTRAS.map((t) => (
                    <li key={t.id}>
                        <Enlace href={`https://www.amazon.${t.tld}/${destino}`} evento={evento} tienda={t.id}>
                            <span className="aOculto">{que} on Amazon </span>{t.nombre}
                        </Enlace>
                    </li>
                ))}
            </ul>
        </div>
    );
}
