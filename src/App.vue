<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue';
import { canonicalDemoID, catalog, findCatalogEntry, findCatalogReference, getWebDisposition, searchCatalogGroups, translateCatalogText } from '@jobs-vue/catalog';
import DemoScreen from '@jobs-vue/demos/DemoScreen.vue';
import { supportsDemo } from '@jobs-vue/demos';
import { locale, observeSystemPreferences, prefs, rememberSearch, rememberVisit, restorePreferences, scheme, setPreference, themes, tr } from '@jobs-vue/shell';
import { browser } from '@jobs-vue/shell/browser';
import DemoDrawer from './DemoDrawer.vue';
import DemoDrawerPage from './DemoDrawerPage.vue';
import DemoFloatingControls from './DemoFloatingControls.vue';
import DemoGroups from './DemoGroups.vue';
import DemoList from './DemoList.vue';
import DemoSettings from './DemoSettings.vue';
import DemoSplash from './DemoSplash.vue';
import RootWorldClock from './RootWorldClock.vue';

const encodedDemo = (id) => 'demo/' + encodeURIComponent(id);
function readRoute() {
  const route = window.location.hash.slice(1);
  const id = demoIDAt(route);
  if (!id) return route;
  const canonical = canonicalDemoID(id);
  if (canonical === id) return route;
  const target = encodedDemo(canonical);
  history.replaceState(history.state, '', '#' + target);
  return target;
}
const current = ref(readRoute());
const splash = ref(prefs.showSplash && !current.value);
const drawerOpen = ref(false);
const functionOpen = ref(false);
const searching = ref(false);
const query = ref('');
const searchInput = ref();
const menuTrigger = ref();
const drawerTrigger = ref();
const menuRoot = ref();
const pinnedIDs = computed(() => new Set(prefs.pinned.map(canonicalDemoID)));
const pinned = computed(() => [...pinnedIDs.value].map(findCatalogEntry).filter((entry) => rootGroupByDemo.has(entry?.id)));
const recent = computed(() => [...new Set(prefs.recent.map(canonicalDemoID))].map(findCatalogEntry).filter((entry) => rootGroupByDemo.has(entry?.id)));
const groups = computed(() => {
  const ordered = new Set([...prefs.order, ...catalog.map(({ id }) => id)]);
  const other = catalog.find(({ id }) => id === 'other');
  ordered.delete('other');
  return [...[...ordered].map(findCatalogEntry).filter((entry) => catalog.includes(entry)), other];
});
const homeGroups = computed(() => groups.value
  .map((group) => ({ ...group, children: group.children.filter(({ id }) => !pinnedIDs.value.has(id)) }))
  .filter(({ children }) => children.length));
const expanded = ref(new Set(homeGroups.value.length ? [homeGroups.value[0].id] : []));
const searchExpanded = ref(new Set());
const searchGroups = computed(() => searchCatalogGroups(query.value, locale.value, groups.value));
const searchCount = computed(() => searchGroups.value.reduce((total, group) => total + group.children.length, 0));
const routeHref = (route) => route ? '#' + route : '#';
const text = (value) => translateCatalogText(value ?? '', locale.value);
const rootGroupByDemo = new Map();
function indexDemoGroup(entries, group) {
  for (const entry of entries) {
    rootGroupByDemo.set(entry.id, group);
    if (entry.children) indexDemoGroup(entry.children, group);
  }
}
for (const group of catalog) indexDemoGroup(group.children, group);
const activeDemo = computed(() => demoAt(current.value));
const referenceDemo = computed(() => {
  if (activeDemo.value) return undefined;
  const id = demoIDAt(current.value);
  if (!id || getWebDisposition(id) === 'available') return undefined;
  return findCatalogReference(id);
});
const archivedExplanation = {
  native: '该示例适用于原生宿主。',
  limited: '浏览器能提供部分相关能力，目前没有对应的 Web 示例。',
  unpublished: '该示例尚未提供可运行的浏览器版本。',
  forbidden: '浏览器 Fetch 禁止使用此 HTTP 方法。',
};
const previousRoute = computed(() => current.value ? history.state?.jobsPrevious || '' : '');
const isHome = computed(() => current.value === '');
const inSearch = computed(() => isHome.value && searching.value);
const isSettings = computed(() => current.value === 'settings');
const pageTitles = {
  settings: '设置', recent: '最近使用', pinned: '置顶', about: '关于', 'user-info': '用户与设备信息',
  'crash-log': '浏览器诊断', 'world-clock': '世界时钟', 'tab-messages': '消息', 'tab-profile': '我的',
};
const title = computed(() => {
  if (activeDemo.value) return text(activeDemo.value.title);
  return tr(referenceDemo.value ? '旧版 Demo 链接' : pageTitles[current.value] || '功能实验室');
});
const separator = computed(() => activeDemo.value ? title.value.indexOf('@') : -1);
const mainTitle = computed(() => separator.value < 0 ? title.value : title.value.slice(0, separator.value).trim());
const subTitle = computed(() => isHome.value ? 'JobsVue3BaseConfigDemo' : separator.value < 0 ? '' : title.value.slice(separator.value + 1).trim());
const tabs = [['', '⌂', 'Demo'], ['tab-messages', '◉', '消息'], ['tab-profile', '♙', '我的']];
const showThemeMenu = computed(() => Boolean(activeDemo.value) || ['recent', 'world-clock', 'crash-log', 'user-info'].includes(current.value));
const themeChoices = [themes[1], themes[2], themes[0]];
const showTabs = computed(() => prefs.usesTabBarEntry && !inSearch.value && tabs.some(([route]) => route === current.value));
const asset = (name) => new URL('static/' + name, document.baseURI).href;

let homeOffset = 0;
let searchReturnOffset = 0;
let searchOffset = 0;
let departedFromHomeForDemo = false;
let stopObserving;
let priorScrollRestoration;
let drawerTouch;

function demoIDAt(route) {
  if (!route.startsWith('demo/')) return undefined;
  try {
    return decodeURIComponent(route.slice(5));
  } catch {
    return undefined;
  }
}

function demoAt(route) {
  const entry = findCatalogEntry(demoIDAt(route));
  return catalog.includes(entry) ? undefined : entry;
}

function onNavigation() {
  const route = readRoute();
  const previous = current.value;
  if (route === previous) return;
  if (!previous) {
    if (searching.value) searchOffset = window.scrollY;
    else {
      homeOffset = window.scrollY;
      departedFromHomeForDemo = Boolean(demoAt(route));
    }
  }
  const leaving = demoAt(previous);
  current.value = route;
  drawerOpen.value = false;
  functionOpen.value = false;
  if (import.meta.env.DEV && leaving && prefs.showDeinitTips && supportsDemo(leaving.id)) {
    browser.showToast({ title: tr('已离开：%@').replace('%@', text(leaving.title)), icon: 'none' });
  }
  if (route) {
    window.scrollTo(0, 0);
    return;
  }
  if (!searching.value && departedFromHomeForDemo && prefs.collapseOnReturn) {
    expanded.value = new Set();
    if (prefs.returnToTop) homeOffset = 0;
  }
  departedFromHomeForDemo = false;
  nextTick(() => window.scrollTo(0, searching.value ? searchOffset : homeOffset));
}

function navigate(route) {
  if (route === current.value) {
    drawerOpen.value = false;
    functionOpen.value = false;
    return;
  }
  history.pushState({ jobsPrevious: current.value }, '', routeHref(route));
  onNavigation();
}

function plainClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey;
}

function follow(event, route) {
  if (!plainClick(event)) return;
  event.preventDefault();
  navigate(route);
}

function goBack(event) {
  if (!plainClick(event)) return;
  event.preventDefault();
  if (typeof history.state?.jobsPrevious === 'string') history.back();
  else navigate('');
}

function openDemo(event, id) {
  if (!plainClick(event)) return;
  if (inSearch.value) rememberSearch(query.value);
  follow(event, encodedDemo(id));
}

function toggleGroup(id) {
  const state = inSearch.value ? searchExpanded : expanded;
  const next = new Set(state.value);
  if (!next.delete(id)) next.add(id);
  state.value = next;
}

function toggleAll() {
  expanded.value = expanded.value.size ? new Set() : new Set(homeGroups.value.map(({ id }) => id));
  functionOpen.value = false;
}

function pin(id) {
  const wasPinned = pinnedIDs.value.has(id);
  const next = wasPinned ? prefs.pinned.filter((item) => canonicalDemoID(item) !== id) : [...prefs.pinned, id];
  setPreference('pinned', next);
  if (inSearch.value) return;
  if (wasPinned) {
    const group = rootGroupByDemo.get(id);
    if (group) expanded.value = new Set([...expanded.value, group.id]);
  } else {
    nextTick(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
}

function moveGroup(id, targetId) {
  const ids = groups.value.map(({ id: groupId }) => groupId);
  const from = ids.indexOf(id);
  const to = ids.indexOf(targetId);
  if (id === 'other' || targetId === 'other' || from < 0 || to < 0 || from === to) return;
  ids.splice(from, 1);
  ids.splice(to, 0, id);
  setPreference('order', ids);
}

function groupNumber(id) {
  const index = homeGroups.value.findIndex((group) => group.id === id);
  return index < 0 ? null : index + 1 + Number(pinned.value.length > 0);
}

function openSearch() {
  searchReturnOffset = window.scrollY;
  functionOpen.value = false;
  drawerOpen.value = false;
  searching.value = true;
  window.scrollTo(0, 0);
  nextTick(() => searchInput.value?.focus({ preventScroll: true }));
}

function closeSearch() {
  searching.value = false;
  query.value = '';
  nextTick(() => {
    menuTrigger.value?.focus({ preventScroll: true });
    window.scrollTo(0, searchReturnOffset);
  });
}

function useHistoryTerm(term) {
  query.value = term;
  searchInput.value?.focus({ preventScroll: true });
}

function submitSearch() {
  rememberSearch(query.value);
  searchInput.value?.blur();
}

function selectTheme(theme) {
  setPreference('theme', theme);
  functionOpen.value = false;
  menuTrigger.value?.focus();
}

function refreshRecent() {
  functionOpen.value = false;
  try {
    prefs.recent = restorePreferences(window.localStorage).recent;
  } catch {
    // The session still has its recent list when the browser disables storage.
  }
}

function closeDrawer() {
  drawerOpen.value = false;
  nextTick(() => drawerTrigger.value?.focus({ preventScroll: true }));
}

function startDrawerSwipe(event) {
  if (!isHome.value || searching.value || drawerOpen.value || splash.value) return;
  const touch = event.touches[0];
  if (touch.clientX <= 18) drawerTouch = { x: touch.clientX, y: touch.clientY };
}

function endDrawerSwipe(event) {
  const start = drawerTouch;
  drawerTouch = undefined;
  if (!start) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - start.x;
  if (dx > 52 && dx > Math.abs(touch.clientY - start.y)) {
    drawerOpen.value = true;
    functionOpen.value = false;
  }
}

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

function escape() {
  if (splash.value) splash.value = false;
  else if (drawerOpen.value) closeDrawer();
  else if (functionOpen.value) {
    functionOpen.value = false;
    menuTrigger.value?.focus();
  } else if (inSearch.value && !document.querySelector('dialog[open]')) closeSearch();
}

function outsideMenu(event) {
  if (functionOpen.value && !menuRoot.value?.contains(event.target)) functionOpen.value = false;
}

watch(searchGroups, (matches) => {
  searchExpanded.value = new Set(matches.map(({ id }) => id));
});
watchEffect(() => {
  document.documentElement.dataset.theme = scheme.value;
  document.documentElement.lang = locale.value;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
  document.title = title.value + ' · Jobs Vue 3';
});
onMounted(() => {
  stopObserving = observeSystemPreferences();
  if (activeDemo.value) rememberVisit(activeDemo.value.id);
  priorScrollRestoration = history.scrollRestoration;
  history.scrollRestoration = 'manual';
  window.addEventListener('popstate', onNavigation);
  window.addEventListener('hashchange', onNavigation);
  document.addEventListener('pointerdown', outsideMenu);
});
watch(activeDemo, (demo) => {
  if (demo) rememberVisit(demo.id);
});
onBeforeUnmount(() => {
  stopObserving?.();
  history.scrollRestoration = priorScrollRestoration;
  window.removeEventListener('popstate', onNavigation);
  window.removeEventListener('hashchange', onNavigation);
  document.removeEventListener('pointerdown', outsideMenu);
});
</script>

<template>
  <div class="web-lab" :data-list-text="prefs.listTextMode" @keydown.esc="escape">
    <DemoDrawer :open="drawerOpen" :mode="prefs.drawerContentMode" @close="closeDrawer" @navigate="navigate" />
    <div
      class="lab-page"
      :class="{ 'drawer-following': drawerOpen && prefs.drawerContentMode === 'following', 'with-tabs': showTabs }"
      :inert="drawerOpen || splash"
      @touchstart.passive="startDrawerSwipe" @touchend.passive="endDrawerSwipe" @touchcancel="drawerTouch = undefined"
    >
      <header v-if="!inSearch" class="global-header">
        <div class="header-content">
          <button v-if="isHome" ref="drawerTrigger" class="nav-pill nav-drawer" :aria-label="tr('菜单')" :aria-expanded="drawerOpen"
            @click="drawerOpen = !drawerOpen; functionOpen = false">
            <span class="drawer-icon" aria-hidden="true">•<i></i>•<i></i>•<i></i></span>
          </button>
          <a v-else-if="!showTabs" class="back-link" :href="routeHref(previousRoute)" @click="goBack">
            <span class="back-chevron" aria-hidden="true"></span>{{ tr('返回') }}
          </a>
          <h1 class="navigation-title">
            <span class="navigation-primary">
              <img v-if="isHome" :src="asset('jobs.png')" alt="" width="20" height="20" />
              <span>{{ mainTitle }}</span>
            </span>
            <small v-if="subTitle">{{ subTitle }}</small>
          </h1>
          <div v-if="isHome || showThemeMenu" ref="menuRoot" class="function-trigger">
            <button ref="menuTrigger" class="nav-pill" :class="{ 'nav-demo-more': !isHome }"
              :aria-label="tr(isHome ? '功能菜单' : functionOpen ? '收起主题与页面操作' : '展开主题与页面操作')"
              :aria-expanded="functionOpen" aria-controls="function-menu"
              @click="functionOpen = !functionOpen">
              <span class="ellipsis-icon" aria-hidden="true">•••</span>
            </button>
            <Transition name="roll">
              <div v-if="functionOpen" id="function-menu" class="function-menu" :class="{ 'theme-actions': !isHome }">
                <template v-if="isHome">
                  <button @click="openSearch"><span class="search-icon" aria-hidden="true"></span>{{ tr('搜索 Demo') }}</button>
                  <button @click="toggleAll"><span class="row-chevron" :class="{ 'chevron-up': expanded.size }" aria-hidden="true"></span>{{ tr(expanded.size ? '全部收缩' : '全部展开') }}</button>
                  <a href="#settings" @click="follow($event, 'settings')"><span aria-hidden="true">⚙</span>{{ tr('设置') }}</a>
                </template>
                <template v-else>
                  <button v-for="[theme, icon, label] in themeChoices" :key="theme" :aria-pressed="theme === prefs.theme" @click="selectTheme(theme)">
                    <span aria-hidden="true">{{ theme === prefs.theme ? '✓' : icon }}</span>{{ tr(label) }}
                  </button>
                  <button v-if="current === 'recent'" @click="refreshRecent"><span aria-hidden="true">↻</span>{{ tr('刷新') }}</button>
                </template>
              </div>
            </Transition>
          </div>
        </div>
      </header>

      <main id="main" class="working-area" :class="{ 'catalog-page': isHome, 'settings-page': isSettings }">
        <template v-if="isHome">
          <template v-if="inSearch">
            <form class="search-field" role="search" @submit.prevent="submitSearch">
              <div class="search-input">
                <span class="search-icon" aria-hidden="true"></span>
                <input ref="searchInput" v-model="query" :aria-label="tr('搜索 Demo')" :placeholder="tr('输入关键词搜索 Demo')"
                  type="search" autocomplete="off" enterkeyhint="search" />
                <button v-if="query" type="button" class="clear-query" :aria-label="tr('清空关键词')" @click="useHistoryTerm('')">×</button>
              </div>
              <button type="button" class="text-button" @click="closeSearch">{{ tr('取消') }}</button>
            </form>
            <template v-if="query.trim()">
              <p v-if="!searchCount" class="empty-state">
                <strong>{{ tr('没有匹配的 Demo') }}</strong>
                <span>{{ tr('试试其他关键词，或清空后查看搜索历史。') }}</span>
              </p>
              <DemoGroups v-else :groups="searchGroups" :expanded="searchExpanded" :group-number="groupNumber" :query="query"
                @toggle="toggleGroup" @open="openDemo" @pin="pin" />
            </template>
            <section v-else class="search-history">
              <header>
                <h2>{{ tr('搜索历史') }}</h2>
                <button v-if="prefs.history.length" class="text-button" @click="confirmClearHistory">{{ tr('清空历史') }}</button>
              </header>
              <ul v-if="prefs.history.length" class="result-list">
                <li v-for="term in prefs.history" :key="term">
                  <button class="history-term" @click="useHistoryTerm(term)"><span aria-hidden="true">◷</span>{{ term }}</button>
                  <button class="row-action" :aria-label="tr('删除') + ' ' + term"
                    @click="setPreference('history', prefs.history.filter((item) => item !== term))">×</button>
                </li>
              </ul>
              <p v-else class="empty-state"><strong>{{ tr('暂无搜索历史') }}</strong><span>{{ tr('输入关键词，查找 Demo。') }}</span></p>
            </section>
          </template>
          <template v-else>
            <section v-if="pinned.length" class="catalog-card pinned-card">
              <h2 class="group-header">
                <span class="group-number" aria-hidden="true">1</span>
                <span class="group-copy">
                  <span>{{ tr('置顶') }} ({{ pinned.length }})</span>
                  <small>{{ pinned.length }} Demo · {{ tr('已置顶') }}</small>
                </span>
              </h2>
              <DemoList :entries="pinned" catalog-rows pin-actions @open="openDemo" @pin="pin" />
            </section>
            <DemoGroups :groups="homeGroups" :expanded="expanded" :group-number="groupNumber" sortable
              @toggle="toggleGroup" @open="openDemo" @pin="pin" @move="moveGroup" />
          </template>
        </template>

        <DemoSettings v-else-if="isSettings" />
        <template v-else-if="['recent', 'pinned'].includes(current)">
          <DemoList v-if="(current === 'recent' ? recent : pinned).length" :entries="current === 'recent' ? recent : pinned"
            :subtitle="current === 'recent' ? (item) => text(rootGroupByDemo.get(item.id)?.title) : undefined"
            :pin-actions="current === 'pinned'" @open="openDemo" @pin="pin" />
          <button v-else-if="current === 'recent'" class="empty-state refresh-empty" @click="refreshRecent">
            <span aria-hidden="true">◷</span>
            <strong>{{ tr('尚无最近使用') }}</strong>
            <span>{{ tr('打开一个 Demo 后会显示在这里，点击重新加载') }}</span>
          </button>
          <p v-else class="empty-state">{{ tr('暂无数据') }}</p>
        </template>
        <template v-else-if="activeDemo">
          <DemoList v-if="activeDemo.children?.length" :entries="activeDemo.children" @open="openDemo" />
          <template v-else>
            <p v-if="activeDemo.subtitle" class="demo-scope">{{ text(activeDemo.subtitle) }}</p>
            <DemoScreen :key="activeDemo.id" :entry="activeDemo" />
          </template>
        </template>
        <div v-else-if="referenceDemo" class="empty-state">
          <strong>{{ text(referenceDemo.title) }}</strong>
          <span>{{ tr(archivedExplanation[getWebDisposition(referenceDemo.id)]) }}</span>
          <a href="#" @click="follow($event, '')">{{ tr('返回目录') }}</a>
        </div>
        <div v-else-if="current === 'about'" class="about">
          <img :src="asset('jobs.png')" alt="" width="68" height="68" />
          <strong>JobsVue3BaseConfigDemo</strong>
          <p>{{ tr('功能实验室') }}</p>
        </div>
        <RootWorldClock v-else-if="current === 'world-clock'" />
        <DemoScreen v-else-if="current === 'tab-messages'" :entry="{ id: 'MessageListDemoVC' }" />
        <DemoDrawerPage v-else-if="['user-info', 'crash-log'].includes(current)" :route="current" />
        <section v-else-if="current === 'tab-profile'" class="utility-links">
          <a href="#user-info" @click="follow($event, 'user-info')">
            {{ tr('用户信息') }} <span class="row-chevron" aria-hidden="true"></span>
          </a>
          <a href="#settings" @click="follow($event, 'settings')">{{ tr('设置') }} <span class="row-chevron" aria-hidden="true"></span></a>
        </section>
        <p v-else class="empty-state">{{ tr('暂无数据') }}</p>
      </main>
      <nav v-if="showTabs" class="entry-tabs" :aria-label="tr('启动入口')">
        <a v-for="[route, icon, name] in tabs" :key="route" :href="routeHref(route)"
          :aria-current="route === current ? 'page' : undefined" @click="follow($event, route)">
          <span aria-hidden="true">{{ icon }}</span>{{ tr(name) }}
        </a>
      </nav>
    </div>
    <DemoFloatingControls :shows-clock="prefs.showClock" :hidden="!isHome || inSearch || drawerOpen || splash"
      @navigate="navigate" @hide-clock="setPreference('showClock', false)" />
    <DemoSplash v-if="splash" @finish="splash = false" />
  </div>
</template>
