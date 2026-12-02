'use client';

import { useState, type CSSProperties } from 'react';
import Image from 'next/image';
import type { Pareja } from './regalo-contenido';

// One page of a book in two states, as printed and filled in, joined by a diagonal line of ink.
// Without `deslizar` the line is set by the style sheet. With it, the reader moves the line with a normal
// slider (mouse, touch or keyboard). Without JavaScript the slider is hidden and the page stays half filled.

export function Tinta({ pareja, sizes, deslizar }: { pareja: Pareja; sizes: string; deslizar?: string }) {
    const [v, setV] = useState(46);
    const { antes, despues, w, h, alt } = pareja;
    // 0 shows none of the ink and 100 all of it: the diagonal needs some extra room on both sides
    const estilo = { aspectRatio: `${w} / ${h}`, ...(deslizar ? { '--r-tinta': `${v * 1.24 - 12}%` } : {}) } as CSSProperties;
    return (
        <div className="rTintaW">
            <div className={deslizar ? 'rTinta rTintaMano' : 'rTinta'} style={estilo}>
                <Image src={antes} alt={alt} width={w} height={h} sizes={sizes} />
                <Image className="rTintaB" src={despues} alt="" width={w} height={h} sizes={sizes} />
                <span className="rTintaL" aria-hidden="true" />
            </div>
            {deslizar && (
                <label className="rDesliza rSoloJs">
                    <span>{deslizar}</span>
                    <input
                        type="range"
                        min={0}
                        max={100}
                        value={v}
                        aria-valuetext={`${v}% filled in`}
                        style={{ '--v': `${v}%` } as CSSProperties}
                        onChange={(e) => setV(Number(e.target.value))}
                    />
                </label>
            )}
        </div>
    );
}
