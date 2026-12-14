import { browser } from '@jobs-vue/shell/browser';
import { locale, tr } from '@jobs-vue/shell';
import localizations from './business-localizations.json' with { type: 'json' };
const dictionary = localizations;
export function bt(key, ...values) {
    const language = locale.value;
    const message = dictionary[language]?.[key] ?? tr(key);
    let index = 0;
    return message.replace(/%@|%d/g, token => String(values[index++] ?? token));
}
export function getStored(key, fallback) {
    try {
        const value = browser.getStorageSync(key);
        return value && typeof value === 'object' ? value : fallback;
    }
    catch {
        return fallback;
    }
}
export function newId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
