import localizations from './catalog-localizations.json' with { type: 'json' };
import { catalog } from './catalog.js';
export { catalog };
const byID = new Map();
function index(items) {
    for (const item of items) {
        byID.set(item.id, item);
        if (item.children)
            index(item.children);
    }
}
index(catalog);
export function findCatalogEntry(id) {
    return byID.get(id);
}
const textByLanguage = localizations;
export function translateCatalogText(text, languageTag) {
    const parts = languageTag.toLowerCase().split(/[-_]/);
    const base = parts[0] ?? '';
    const traditional = parts.some(part => part === 'hant' || part === 'tw' || part === 'hk' || part === 'mo');
    const language = base === 'zh' ? (traditional ? 'zh-Hant' : 'zh-Hans') : base;
    const translations = textByLanguage[language] ?? {};
    return Object.prototype.hasOwnProperty.call(translations, text) ? translations[text] ?? text : text;
}

const entries = [...byID.values()].filter((entry) => !catalog.includes(entry));

export function searchCatalog(query, locale) {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    const exact = [];
    const matches = [];
    for (const entry of entries) {
        if (entry.id.toLowerCase() === needle) {
            exact.push(entry);
            continue;
        }
        const fields = [entry.id, entry.title, entry.subtitle, entry.swiftType].filter(Boolean);
        const localized = fields.map((text) => translateCatalogText(text, locale));
        if ([...fields, ...localized].some((text) => text.toLowerCase().includes(needle))) matches.push(entry);
    }
    return [...exact, ...matches];
}
