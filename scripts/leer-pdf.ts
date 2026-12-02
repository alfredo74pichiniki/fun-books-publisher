// A very small PDF reader for the tests: the pages of a file, in order, and the images of each one (size in pixels
// and weight in bytes: the picture of a blank page weighs almost nothing).
// It only understands what our download PDFs use (a classic cross-reference table, no object streams) and throws
// with anything else, so a file it cannot read never passes a test by accident.
import { readFileSync } from 'node:fs';

export type PaginaPdf = { imagenes: { w: number; h: number; bytes: number }[] };

export function paginasPdf(ruta: URL | string): PaginaPdf[] {
    const t = readFileSync(ruta).toString('latin1');
    const inicio = Number(/startxref\s+(\d+)\s+%%EOF\s*$/.exec(t.slice(-200))?.[1]);
    if (!t.startsWith('xref', inicio)) throw new Error(`${ruta}: no classic cross-reference table`);
    const fin = t.indexOf('trailer', inicio);
    const trailer = t.slice(fin, fin + 2000);
    if (trailer.includes('/Prev') || trailer.includes('/XRefStm')) throw new Error(`${ruta}: more than one table`);

    const donde = new Map<number, number>();
    const lineas = t.slice(inicio, fin).split(/[\r\n]+/).map((l) => l.trim()).filter(Boolean).slice(1);
    for (let i = 0; i < lineas.length;) {
        const [primero, cuantos] = lineas[i++].split(' ').map(Number);
        for (let n = 0; n < cuantos; n++, i++) {
            const [pos, , tipo] = lineas[i].split(' ');
            if (tipo === 'n') donde.set(primero + n, Number(pos));
        }
    }
    /** The dictionary of an object, without its stream. */
    const objeto = (n: number): string => {
        const pos = donde.get(n);
        if (pos === undefined || !new RegExp(`^${n} \\d+ obj`).test(t.slice(pos, pos + 30))) throw new Error(`${ruta}: object ${n} not found`);
        const trozo = t.slice(pos, t.indexOf('endobj', pos));
        return trozo.split(/stream\r?\n/)[0];
    };
    const ref = (dic: string, clave: string) => {
        const m = new RegExp(`/${clave}\\s+(\\d+)\\s+\\d+\\s+R`).exec(dic);
        return m ? Number(m[1]) : undefined;
    };
    /** The weight of a stream: the number itself, or the object that holds it. */
    const peso = (dic: string): number => {
        const r = ref(dic, 'Length');
        const n = r !== undefined ? Number(/obj\s+(\d+)/.exec(objeto(r))?.[1]) : Number(/\/Length\s+(\d+)/.exec(dic)?.[1]);
        if (!Number.isFinite(n)) throw new Error(`${ruta}: an image without its weight`);
        return n;
    };
    /** The images named in the resources of a page (own or inherited). */
    const imagenes = (recursos: string) => {
        const x = ref(recursos, 'XObject');
        const lista = x !== undefined ? objeto(x) : /\/XObject\s*<<([^>]*)>>/.exec(recursos)?.[1] ?? '';
        return [...lista.matchAll(/\/[^\s/]+\s+(\d+)\s+\d+\s+R/g)].map((m) => objeto(Number(m[1])))
            .filter((o) => /\/Subtype\s*\/Image/.test(o))
            .map((o) => ({ w: Number(/\/Width\s+(\d+)/.exec(o)?.[1]), h: Number(/\/Height\s+(\d+)/.exec(o)?.[1]), bytes: peso(o) }));
    };

    const paginas: PaginaPdf[] = [];
    const baja = (n: number, heredados: string) => {
        const o = objeto(n);
        const r = ref(o, 'Resources');
        const recursos = r !== undefined ? objeto(r) : /\/Resources\s*<</.test(o) ? o.slice(o.search(/\/Resources\s*<</)) : heredados;
        const hijos = /\/Kids\s*\[([^\]]*)\]/.exec(o)?.[1];
        if (hijos === undefined) paginas.push({ imagenes: imagenes(recursos) });
        else for (const m of hijos.matchAll(/(\d+)\s+\d+\s+R/g)) baja(Number(m[1]), recursos);
    };
    const raiz = ref(objeto(ref(trailer, 'Root')!), 'Pages')!;
    baja(raiz, '');
    const dice = Number(/\/Count\s+(\d+)/.exec(objeto(raiz))?.[1]);
    if (dice !== paginas.length) throw new Error(`${ruta}: ${paginas.length} pages read, the file says ${dice}`);
    return paginas;
}
