import localizations from './catalog-localizations.json' with { type: 'json' };
import { catalog as swiftCatalog } from './catalog.js';
import { getWebDisposition } from './web-availability.js';
import { webEntryDetails, webGroupTitles, webTitleTranslations } from './web-labels.js';
export { canonicalDemoID, getWebDisposition, legacyDemoRedirects } from './web-availability.js';
export { swiftCatalog };

function projectEntries(items) {
    return items.flatMap((entry) => {
        if (getWebDisposition(entry.id) !== 'available') return [];
        const { title, summary } = webEntryDetails[entry.id] ?? {};
        const children = entry.children && projectEntries(entry.children);
        if (children && !children.length) return [];
        return [{
            id: entry.id,
            title: title ?? entry.title,
            subtitle: summary,
            icon: entry.icon,
            ...(children ? { children } : {}),
        }];
    });
}

export const catalog = swiftCatalog.flatMap((group) => {
    const children = group.id === 'database'
        ? [
            { id: 'IndexedDBDemo', title: 'IndexedDB', icon: 'cylinder.fill', subtitle: webEntryDetails.IndexedDBDemo?.summary },
            { id: 'JobsMobileDBDemo', title: 'JobsMobileDB', icon: 'cylinder.fill', subtitle: 'WebAssembly · OPFS' },
        ]
        : projectEntries(group.children);
    const projected = children.length ? [{ id: group.id, title: webGroupTitles[group.id] ?? group.title, children }] : [];
    if (group.id === 'database') {
        projected.push({
            id: 'basic-navigation',
            title: '基础功能与导航容器',
            children: [
                { id: 'JobsMediaGridDemoVC', title: '九宫格', icon: 'square.grid.3x3' },
                { id: 'JobsMediaGridMomentsDemoVC', title: '朋友圈', icon: 'rectangle.stack' },
            ],
        });
    }
    return projected;
});

const byID = new Map();
const referenceByID = new Map();
function index(items, destination) {
    for (const item of items) {
        destination.set(item.id, item);
        if (item.children) index(item.children, destination);
    }
}
index(catalog, byID);
index(swiftCatalog, referenceByID);
export function findCatalogEntry(id) {
    return byID.get(id);
}
export function findCatalogReference(id) {
    return referenceByID.get(id);
}

export function translateCatalogText(text, languageTag) {
    const parts = languageTag.toLowerCase().split(/[-_]/);
    const base = parts[0] ?? '';
    const traditional = parts.some(part => part === 'hant' || part === 'tw' || part === 'hk' || part === 'mo');
    const language = base === 'zh' ? (traditional ? 'zh-Hant' : 'zh-Hans') : base;
    const webTranslations = webTitleTranslations[language];
    if (webTranslations && Object.hasOwn(webTranslations, text)) return webTranslations[text];
    const translations = localizations[language] ?? {};
    return Object.prototype.hasOwnProperty.call(translations, text) ? translations[text] ?? text : text;
}

const entries = [...byID.values()].filter((entry) => !catalog.includes(entry));

function matchesText(text, needle, locale) {
    return text.toLowerCase().includes(needle)
        || translateCatalogText(text, locale).toLowerCase().includes(needle);
}

function matchesEntry(entry, needle, locale) {
    return [entry.id, entry.title, entry.subtitle]
        .some((text) => text && matchesText(text, needle, locale));
}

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
        if (matchesEntry(entry, needle, locale)) matches.push(entry);
    }
    return [...exact, ...matches];
}

function matchingChildren(items, needle, locale) {
    return items.flatMap((entry) => matchesEntry(entry, needle, locale)
        ? [entry]
        : matchingChildren(entry.children ?? [], needle, locale));
}

export function searchCatalogGroups(query, locale, groups = catalog) {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    const results = [];
    for (const group of groups) {
        const children = matchesText(group.title, needle, locale)
            ? group.children
            : matchingChildren(group.children, needle, locale);
        if (children.length > 0) results.push({ ...group, children });
    }
    return results;
}
