import { computed, reactive, ref } from 'vue';
import translations from './translations.json' with { type: 'json' };

export const languages = [
  ['system', '🌐', '跟随系统'],
  ['zh-Hans', '🇨🇳', '简体中文'],
  ['zh-Hant', '🇨🇳', '繁體中文'],
  ['bo', '🇨🇳', 'བོད་ཡིག'],
  ['en', '🇺🇸', 'English'],
  ['ja', '🇯🇵', '日本語'],
  ['fr', '🇫🇷', 'Français'],
  ['es', '🇪🇸', 'Español'],
  ['de', '🇩🇪', 'Deutsch'],
  ['ru', '🇷🇺', 'Русский'],
  ['ko', '🇰🇷', '한국어'],
  ['tl', '🇵🇭', 'Tagalog'],
];

export const themes = [
  ['system', '◐', '跟随系统'],
  ['light', '☀', '白天'],
  ['dark', '◑', '黑夜'],
];

const storageKey = 'jobs.vue.preferences.v1';
const defaults = {
  theme: 'system',
  language: 'system',
  showSplash: true,
  showClock: true,
  collapseOnReturn: true,
  returnToTop: true,
  pinned: [],
  recent: [],
  history: [],
  order: [],
};

export function restorePreferences(storage) {
  const restored = { ...defaults };
  try {
    const raw = JSON.parse(storage?.getItem(storageKey) ?? 'null');
    if (!raw || typeof raw !== 'object') return restored;
    for (const key of ['showSplash', 'showClock', 'collapseOnReturn', 'returnToTop']) {
      if (typeof raw[key] === 'boolean') restored[key] = raw[key];
    }
    for (const key of ['pinned', 'recent', 'history', 'order']) {
      if (Array.isArray(raw[key])) restored[key] = [...new Set(raw[key].filter((id) => typeof id === 'string'))];
    }
    if (themes.some(([id]) => raw.theme === id)) restored.theme = raw.theme;
    if (languages.some(([id]) => raw.language === id)) restored.language = raw.language;
  } catch {
    // The browser may block storage access or contain an older invalid value.
  }
  return restored;
}

export function matchLocale(preferred) {
  for (const tag of preferred) {
    const normalized = tag.toLowerCase().replaceAll('_', '-');
    const primary = normalized.split('-')[0];
    if (primary === 'zh') return /hant|-(tw|hk|mo)(-|$)/.test(normalized) ? 'zh-Hant' : 'zh-Hans';
    if (primary === 'fil') return 'tl';
    if (languages.some(([id]) => id !== 'system' && id === primary)) return primary;
  }
  return 'en';
}

function browserStorage() {
  try { return globalThis.window?.localStorage; }
  catch { return undefined; }
}

export const prefs = reactive(restorePreferences(browserStorage()));
const darkQuery = globalThis.window?.matchMedia('(prefers-color-scheme: dark)');
const systemDark = ref(darkQuery?.matches ?? false);
const systemLanguage = ref(matchLocale(globalThis.navigator?.languages ?? []));
export const scheme = computed(() => prefs.theme === 'system' ? (systemDark.value ? 'dark' : 'light') : prefs.theme);
export const locale = computed(() => prefs.language === 'system' ? systemLanguage.value : prefs.language);

export function observeSystemPreferences() {
  const update = () => {
    systemDark.value = darkQuery.matches;
    systemLanguage.value = matchLocale(navigator.languages);
  };
  update();
  darkQuery.addEventListener('change', update);
  window.addEventListener('languagechange', update);
  return () => {
    darkQuery.removeEventListener('change', update);
    window.removeEventListener('languagechange', update);
  };
}

export function setPreference(key, value) {
  prefs[key] = value;
  try {
    browserStorage()?.setItem(storageKey, JSON.stringify(prefs));
  } catch {
    // Current-session settings stay usable when persistence is blocked.
  }
}

export function rememberVisit(id) {
  setPreference('recent', [id, ...prefs.recent.filter((entry) => entry !== id)].slice(0, 25));
}

export function rememberSearch(value) {
  const term = value.trim();
  if (term) setPreference('history', [term, ...prefs.history.filter((item) => item !== term)].slice(0, 16));
}

export function tr(key) {
  return Object.hasOwn(translations[locale.value] ?? {}, key) ? translations[locale.value][key] : key;
}
