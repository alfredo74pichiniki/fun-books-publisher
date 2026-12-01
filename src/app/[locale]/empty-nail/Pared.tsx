// The wall of the Portrait Gallery (Room 42): the edges of two pictures, the empty space between them and the nail.
// The nail, the empty space and the two pictures are on page 118 of the book. The rest is decoration.

function Retrato({ x, tono }: { x: number; tono: string }) {
    return (
        <g transform={`translate(${x} 150)`}>
            <rect x="-6" y="10" width="262" height="352" rx="4" fill="#000" opacity=".5" filter="url(#e-sombra)" />
            <rect width="250" height="340" rx="3" fill="url(#e-oro)" />
            <rect x="9" y="9" width="232" height="322" fill="none" stroke="#5b3a08" strokeWidth="2" />
            <rect x="17" y="17" width="216" height="306" fill="url(#e-oro2)" />
            <g clipPath="url(#e-lienzo)">
                <rect x="27" y="27" width="196" height="286" fill={tono} />
                <rect x="27" y="27" width="196" height="286" fill="url(#e-fondo)" />
            </g>
        </g>
    );
}

export function Pared() {
    return (
        <svg viewBox="0 0 640 640" role="img" aria-label="A wall with the edges of two pictures. Between them, under a small lamp, there is an empty space with one nail.">
            <defs>
                <linearGradient id="e-muro" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#5a1f78" />
                    <stop offset=".7" stopColor="#34114f" />
                    <stop offset="1" stopColor="#1f0a33" />
                </linearGradient>
                <pattern id="e-rayas" width="40" height="40" patternUnits="userSpaceOnUse">
                    <rect width="20" height="40" fill="#fff" opacity=".04" />
                </pattern>
                <linearGradient id="e-luz" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#FFE7B8" stopOpacity=".85" />
                    <stop offset=".4" stopColor="#FFC56B" stopOpacity=".42" />
                    <stop offset="1" stopColor="#FFB04D" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="e-oro" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#FFE9A6" />
                    <stop offset=".3" stopColor="#D79A2B" />
                    <stop offset=".6" stopColor="#8A5510" />
                    <stop offset="1" stopColor="#E9B64A" />
                </linearGradient>
                <linearGradient id="e-oro2" x1="1" y1="1" x2="0" y2="0">
                    <stop offset="0" stopColor="#FFDF8E" />
                    <stop offset=".5" stopColor="#A66A17" />
                    <stop offset="1" stopColor="#5E3808" />
                </linearGradient>
                <radialGradient id="e-fondo" cx=".5" cy=".35" r=".8">
                    <stop offset="0" stopColor="#FFD9A0" stopOpacity=".6" />
                    <stop offset="1" stopColor="#0d0613" stopOpacity=".7" />
                </radialGradient>
                <radialGradient id="e-clavo" cx=".35" cy=".3" r=".8">
                    <stop offset="0" stopColor="#FFF6E0" />
                    <stop offset=".5" stopColor="#C3C9D6" />
                    <stop offset="1" stopColor="#7C8498" />
                </radialGradient>
                <linearGradient id="e-metal" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#F4F6FB" />
                    <stop offset=".45" stopColor="#9AA2B5" />
                    <stop offset="1" stopColor="#4c5266" />
                </linearGradient>
                <linearGradient id="e-zocalo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#7a2a4f" />
                    <stop offset=".12" stopColor="#3d1230" />
                    <stop offset="1" stopColor="#1d0818" />
                </linearGradient>
                <clipPath id="e-lienzo"><rect x="27" y="27" width="196" height="286" /></clipPath>
                <clipPath id="e-marco"><rect width="640" height="640" rx="22" /></clipPath>
                <filter id="e-sombra" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="12" /></filter>
                <filter id="e-borde" x="-20%" y="-10%" width="140%" height="120%"><feGaussianBlur stdDeviation="9" /></filter>
                <filter id="e-suave" x="-150%" y="-60%" width="400%" height="220%"><feGaussianBlur stdDeviation="2.4" /></filter>
            </defs>
            <g clipPath="url(#e-marco)">
                <rect width="640" height="640" fill="url(#e-muro)" />
                <rect width="640" height="640" fill="url(#e-rayas)" />
                <path d="M278 78 96 548h448L362 78z" fill="url(#e-luz)" filter="url(#e-borde)" />
                <Retrato x={-152} tono="#0f7a86" />
                <Retrato x={542} tono="#b02a62" />
                <path d="M320 0v34" stroke="#B57A1C" strokeWidth="7" />
                <path d="M262 74c2-28 26-42 58-42s56 14 58 42z" fill="url(#e-oro)" />
                <rect x="256" y="72" width="128" height="9" rx="4.5" fill="#FFF3D2" />
                {/* the nail, driven into the wall at an angle, and its shadow, apart from it */}
                <path d="M324 291 301 352" stroke="#160720" strokeWidth="8" strokeLinecap="round" opacity=".6" filter="url(#e-suave)" />
                <ellipse cx="299" cy="356" rx="20" ry="8" transform="rotate(20 299 356)" fill="#160720" opacity=".55" filter="url(#e-suave)" />
                <ellipse cx="325" cy="289" rx="9" ry="7" fill="#160720" opacity=".85" />
                <path d="m287 232 11-7 32 63-7 4z" fill="url(#e-metal)" />
                <ellipse cx="292" cy="228" rx="25" ry="10" transform="rotate(-30 292 228)" fill="#3b4154" />
                <ellipse cx="290" cy="225" rx="25" ry="10" transform="rotate(-30 290 225)" fill="url(#e-clavo)" />
                <rect y="552" width="640" height="88" fill="url(#e-zocalo)" />
                <rect y="547" width="640" height="10" fill="url(#e-oro)" />
            </g>
        </svg>
    );
}
