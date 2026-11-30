<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue';
import { catalog, findCatalogEntry, searchCatalog, translateCatalogText } from '@jobs-vue/catalog';
import DemoScreen from '@jobs-vue/demos/DemoScreen.vue';
import { supportsDemo } from '@jobs-vue/demos';
import { locale, observeSystemPreferences, prefs, rememberSearch, rememberVisit, scheme, setPreference, themes, tr } from '@jobs-vue/shell';
import { browser } from '@jobs-vue/shell/browser';
import PreferenceMenu from './PreferenceMenu.vue';
import DemoList from './DemoList.vue';

const path = () => window.location.hash.slice(1);
const current = ref(path());
const query = ref('');
function confirmClearHistory() {
  browser.showModal({
    title: tr('清空历史'),
    confirmText: tr('清空'),
    cancelText: tr('取消'),
    confirmFirst: true,
    success: ({ confirm }) => {
      if (confirm) setPreference('history', []);
    },
  });
}
const group = ref(catalog[0].id);
const splash = ref(prefs.showSplash && !current.value);
const seconds = ref(5);
const clock = ref(Date.now());
const navOpen = ref(false);
const orderEdit = ref(false);
const pinned = computed(() => prefs.pinned.map(findCatalogEntry).filter(Boolean));
const recent = computed(() => prefs.recent.map(findCatalogEntry).filter(Boolean));
const groups = computed(() => {
  const index = new Map(catalog.map((item) => [item.id, item]));
  const order = prefs.order.map((id) => {
    const item = index.get(id);
    index.delete(id);
    return item;
  }).filter((item) => item && item.id !== 'other');
  return [...order, ...[...index.values()].filter((item) => item.id !== 'other'), catalog.find((item) => item.id === 'other')];
});
const selectedGroup = computed(() => groups.value.find((item) => item.id === group.value));
const activeDemo = computed(() => {
  if (!current.value.startsWith('demo/')) return undefined;
  try { return findCatalogEntry(decodeURIComponent(current.value.slice(5))); }
  catch { return undefined; }
});
const isHome = computed(() => !current.value);
const results = computed(() => searchCatalog(query.value, locale.value));
const selection = computed(() => current.value === 'recent' ? recent.value : current.value === 'pinned' ? pinned.value :
  query.value.trim() ? results.value : selectedGroup.value?.children ?? []);
const isSettings = computed(() => current.value === 'settings');
const themeName = computed(() => themes.find(([value]) => value === prefs.theme)?.[2]);
const normalizedTitle = (value) => translateCatalogText(value ?? '', locale.value);
const routeHref = (id) => '#demo/' + encodeURIComponent(id);
const title = computed(() => activeDemo.value ? normalizedTitle(activeDemo.value.title) :
  current.value === 'settings' ? tr('设置') : current.value === 'recent' ? tr('最近使用') :
    current.value === 'pinned' ? tr('置顶') : current.value === 'about' ? tr('关于') : tr('功能实验室'));
const asset = (name) => new URL('static/' + name, document.baseURI).href;
const available = (item) => item.children?.length || supportsDemo(item.id);
let clockTimer;
let splashTimer;
let stopObserving;

function hideSplash() {
  splash.value = false;
  window.clearInterval(splashTimer);
}

function onNavigation() {
  current.value = path();
  navOpen.value = false;
  if (prefs.returnToTop) window.scrollTo(0, 0);
}

function selectGroup(id) {
  group.value = group.value === id ? '' : id;
  query.value = '';
  if (!isHome.value) window.location.hash = '';
}

function pin(id) {
  setPreference('pinned', prefs.pinned.includes(id) ? prefs.pinned.filter((item) => item !== id) : [...prefs.pinned, id]);
}

function selectDemo(event, id) {
  if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  rememberSearch(query.value);
  rememberVisit(id);
}

function moveGroup(id, delta) {
  const ids = groups.value.filter((item) => item.id !== 'other').map((item) => item.id);
  const from = ids.indexOf(id);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= ids.length) return;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  setPreference('order', ids);
}

function cycleTheme() {
  const currentIndex = themes.findIndex(([mode]) => mode === prefs.theme);
  setPreference('theme', themes[(currentIndex + 1) % themes.length][0]);
}

watch(activeDemo, (demo) => { if (demo) rememberVisit(demo.id); }, { immediate: true });
watch(isHome, (home, wasHome) => { if (home && !wasHome && prefs.collapseOnReturn && !query.value) group.value = ''; });
watchEffect(() => {
  document.documentElement.dataset.theme = scheme.value;
  document.documentElement.lang = locale.value;
  document.title = title.value + ' · Jobs Vue 3';
});
onMounted(() => {
  stopObserving = observeSystemPreferences();
  window.addEventListener('hashchange', onNavigation);
  clockTimer = window.setInterval(() => { clock.value = Date.now(); }, 1000);
  if (splash.value) splashTimer = window.setInterval(() => { if (--seconds.value <= 0) hideSplash(); }, 1000);
});
onBeforeUnmount(() => {
  stopObserving?.();
  window.removeEventListener('hashchange', onNavigation);
  window.clearInterval(clockTimer);
  window.clearInterval(splashTimer);
});
</script>

<template>
  <div class="web-lab" @keydown.esc="navOpen = false; hideSplash()">
    <header class="global-header">
      <div class="header-content">
        <button class="tool-button mobile-nav" :aria-expanded="navOpen" :aria-label="tr('菜单')" @click="navOpen = !navOpen">☰</button>
        <a href="#" class="brand" @click="query = ''">
          <img :src="asset('jobs.png')" alt="" width="34" height="34" />
          <span>{{ tr('功能实验室') }} <small>Vue 3</small></span>
        </a>
        <time v-if="prefs.showClock" class="header-clock">{{ new Date(clock).toLocaleTimeString(locale, { hour12: false }) }}</time>
        <PreferenceMenu v-if="!isSettings" />
      </div>
    </header>

    <div class="workspace">
      <aside class="directory" :class="{ 'directory-open': navOpen }">
        <nav :aria-label="tr('功能实验室')">
          <div class="nav-utilities">
            <a href="#pinned">{{ tr('置顶') }}</a>
            <a href="#recent">{{ tr('最近使用') }}</a>
            <a href="#settings">{{ tr('设置') }}</a>
            <a href="#about">{{ tr('关于') }}</a>
          </div>
          <div class="nav-title"><strong>{{ tr('Demo 目录') }}</strong>
            <button class="small-button" :aria-pressed="orderEdit" @click="orderEdit = !orderEdit">{{ tr(orderEdit ? '完成' : '排序') }}</button>
          </div>
          <div v-for="item in groups" :key="item.id" class="group-item desktop-groups">
            <button class="group-button" :aria-pressed="group === item.id && !query && isHome" @click="selectGroup(item.id); navOpen = false">
              <span>{{ normalizedTitle(item.title) }}</span><small>{{ item.children.length }}</small>
            </button>
            <div v-if="orderEdit && item.id !== 'other'" class="order-tools">
              <button class="small-button" :aria-label="tr('上移')" @click="moveGroup(item.id, -1)">↑</button>
              <button class="small-button" :aria-label="tr('下移')" @click="moveGroup(item.id, 1)">↓</button>
            </div>
          </div>
        </nav>
      </aside>

      <main class="working-area" id="main">
        <div v-if="isHome" class="search-field">
          <label for="demo-search">{{ tr('搜索 Demo') }}</label>
          <form role="search" @submit.prevent="rememberSearch(query)">
            <input id="demo-search" v-model="query" type="search" :placeholder="tr('搜索 Demo')" autocomplete="off" />
            <button class="tool-button" type="submit">{{ tr('搜索') }}</button>
          </form>
          <div v-if="!query && prefs.history.length" class="search-history">
            <span v-for="term in prefs.history.slice(0, 5)" :key="term" class="search-history-item">
              <button class="small-button" @click="query = term">{{ term }}</button>
              <button class="small-button" :aria-label="tr('删除') + ' ' + term"
                @click="setPreference('history', prefs.history.filter(item => item !== term))">×</button>
            </span>
            <button class="small-button" @click="confirmClearHistory">{{ tr('清空历史') }}</button>
          </div>
        </div>

        <template v-if="isHome || ['recent', 'pinned'].includes(current)">
          <div :class="{ 'desktop-groups': isHome && !query.trim() }">
            <h1>{{ isHome && query.trim() ? tr('搜索结果') : isHome && selectedGroup ? normalizedTitle(selectedGroup.title) : title }}</h1>
            <DemoList v-if="selection.length" :entries="selection" @open="selectDemo" @pin="pin" />
            <p v-else class="empty-state">{{ query.trim() ? tr('没有匹配的 Demo') : isHome ? tr('请选择分组') : tr('暂无数据') }}</p>
          </div>
          <div v-if="isHome && !query.trim()" class="mobile-groups">
            <h1>{{ title }}</h1>
            <section v-for="(item, index) in groups" :id="'group-' + item.id" :key="item.id" class="mobile-group">
              <h2>
                <button class="group-button" :aria-expanded="group === item.id" :aria-controls="'entries-' + item.id" @click="selectGroup(item.id)">
                  <span class="group-number" aria-hidden="true">{{ index + 1 }}</span>
                  <span class="group-label">{{ normalizedTitle(item.title) }}</span>
                  <small>{{ item.children.length }}</small>
                  <span aria-hidden="true">{{ group === item.id ? '⌄' : '›' }}</span>
                </button>
              </h2>
              <div v-if="orderEdit && item.id !== 'other'" class="order-tools">
                <button class="small-button" :aria-label="tr('上移')" @click="moveGroup(item.id, -1)">↑</button>
                <button class="small-button" :aria-label="tr('下移')" @click="moveGroup(item.id, 1)">↓</button>
              </div>
              <DemoList v-show="group === item.id" :id="'entries-' + item.id" :entries="item.children" @open="selectDemo" @pin="pin" />
            </section>
          </div>
        </template>

        <template v-else>
          <a class="back-link" href="#">{{ tr('返回') }}</a>
          <h1>{{ title }}</h1>
          <div v-if="isSettings" class="settings-panel">
            <button class="setting-row" @click="cycleTheme"><span>{{ tr('主题切换') }}</span><strong>{{ tr(themeName) }}</strong></button>
            <div class="setting-row"><span>{{ tr('语言') }}</span><PreferenceMenu :show-theme="false" /></div>
            <label v-for="[key, label] in [['showSplash', '启动开屏'], ['showClock', '显示时钟'], ['collapseOnReturn', '返回时折叠分组'], ['returnToTop', '返回顶部']]" :key="key" class="setting-row">
              <span>{{ tr(label) }}</span><input type="checkbox" :checked="prefs[key]" @change="setPreference(key, $event.target.checked)" />
            </label>
          </div>
          <div v-else-if="current === 'about'" class="settings-panel about">
            <img :src="asset('jobs.png')" alt="" width="68" height="68" />
            <strong>Jobs Vue 3</strong>
            <p>{{ tr('功能实验室') }}</p>
          </div>
          <template v-else-if="activeDemo">
            <p v-if="!['JobsAvatarHistoryDemoVC', 'MessageListDemoVC'].includes(activeDemo.id)" class="detail-id">{{ activeDemo.id }}</p>
            <ul v-if="activeDemo.children?.length" class="result-list">
              <li v-for="item in activeDemo.children" :key="item.id">
                <a class="demo-link" :href="routeHref(item.id)" @click="selectDemo($event, item.id)">
                  <span>{{ normalizedTitle(item.title) }}</span>
                  <small v-if="activeDemo.id !== 'HomeLinkageDemoListVC'">{{ item.id }}</small>
                  <small v-else-if="item.subtitle">{{ item.subtitle }}</small>
                </a>
                <span v-if="!available(item)" class="pending">{{ tr('待移植') }}</span>
              </li>
            </ul>
            <DemoScreen v-else :key="activeDemo.id" :entry="activeDemo" />
          </template>
          <p v-else class="empty-state">{{ tr('暂无数据') }}</p>
        </template>
      </main>
    </div>
    <div v-if="splash" class="launch-splash" role="dialog" aria-modal="true" :aria-label="tr('启动开屏')">
      <img :src="asset('splash.jpg')" alt="" />
      <button class="tool-button" type="button" @click="hideSplash">{{ tr('跳过') }} {{ seconds }}</button>
    </div>
  </div>
</template>
