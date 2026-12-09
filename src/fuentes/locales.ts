// Fuentes de la web guardadas en el repositorio (9 dic 2026). Antes las bajaba next/font/google de Google en
// cada compilacion, y cuando Google no contestaba la publicacion fallaba (8 y 9 dic). Mismos archivos (latin) que
// servia Google; los genera scripts/baja_fuentes.py. No se tocan a mano.
import localFont from 'next/font/local';

export const anton = localFont({
  src: [
    {
      path: './archivos/Anton-normal-400.woff2',
      weight: '400',
      style: 'normal'
    }
  ],
  display: 'swap',
  preload: false
});

export const atkinson = localFont({
  src: [
    {
      path: './archivos/AtkinsonHyperlegible-normal-400.woff2',
      weight: '400',
      style: 'normal'
    },
    {
      path: './archivos/AtkinsonHyperlegible-normal-700.woff2',
      weight: '700',
      style: 'normal'
    }
  ],
  display: 'swap',
  preload: false
});

export const bebasNeue = localFont({
  src: [
    {
      path: './archivos/BebasNeue-normal-400.woff2',
      weight: '400',
      style: 'normal'
    }
  ],
  display: 'swap',
  preload: false
});

export const bitter = localFont({
  src: [
    {
      path: './archivos/Bitter-normal-400-700.woff2',
      weight: '400 700',
      style: 'normal'
    }
  ],
  display: 'swap',
  preload: false
});

export const courierPrime = localFont({
  src: [
    {
      path: './archivos/CourierPrime-normal-400.woff2',
      weight: '400',
      style: 'normal'
    },
    {
      path: './archivos/CourierPrime-normal-700.woff2',
      weight: '700',
      style: 'normal'
    }
  ],
  display: 'swap',
  preload: false
});

export const frauncesItalica = localFont({
  src: [
    {
      path: './archivos/Fraunces-italic-600-900.woff2',
      weight: '600 900',
      style: 'italic'
    }
  ],
  display: 'swap',
  preload: false
});

export const frauncesVariable = localFont({
  src: [
    {
      path: './archivos/Fraunces-normal-100-900.woff2',
      weight: '100 900',
      style: 'normal'
    }
  ],
  display: 'swap',
  variable: '--a-display'
});

export const inter = localFont({
  src: [
    {
      path: './archivos/Inter-normal-100-900.woff2',
      weight: '100 900',
      style: 'normal'
    }
  ],
  display: 'swap',
  variable: '--font-inter',
  preload: false
});

export const lexend = localFont({
  src: [
    {
      path: './archivos/Lexend-normal-400-700.woff2',
      weight: '400 700',
      style: 'normal'
    }
  ],
  display: 'swap',
  preload: false
});

export const manrope = localFont({
  src: [
    {
      path: './archivos/Manrope-normal-200-800.woff2',
      weight: '200 800',
      style: 'normal'
    }
  ],
  display: 'swap',
  variable: '--a-texto'
});

export const pacifico = localFont({
  src: [
    {
      path: './archivos/Pacifico-normal-400.woff2',
      weight: '400',
      style: 'normal'
    }
  ],
  display: 'swap',
  preload: false
});

export const playfair = localFont({
  src: [
    {
      path: './archivos/PlayfairDisplay-normal-400-900.woff2',
      weight: '400 900',
      style: 'normal'
    }
  ],
  display: 'swap',
  variable: '--font-playfair',
  preload: false
});

export const playfairNegra = localFont({
  src: [
    {
      path: './archivos/PlayfairDisplay-normal-700-900.woff2',
      weight: '700 900',
      style: 'normal'
    }
  ],
  display: 'swap',
  preload: false
});

export const specialElite = localFont({
  src: [
    {
      path: './archivos/SpecialElite-normal-400.woff2',
      weight: '400',
      style: 'normal'
    }
  ],
  display: 'swap',
  preload: false
});
