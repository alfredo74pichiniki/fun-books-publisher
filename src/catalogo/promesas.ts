// Words a QR page never uses to talk about what it offers (Alfredo, 1 dec 2026): KDP says that "promises of gifts or
// rewards are never allowed". Used by the tests of the gift pages that have an active entry in cruces.ts.
// Only whole words count: the address (/bonus/...), class names and event names are not words on the page.
export const PROMESAS = /(?<![\w-])(gift(s|ed|ing)?|free|bonus(es)?|reward(s|ed)?|prizes?|giveaways?|freebies?|extra pages?|regal(o|os|ar|amos)|gratis|gratuit[oa]s?|premios?)(?![\w-])/i;
