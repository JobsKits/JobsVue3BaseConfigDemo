<script setup>
import { nextTick, ref, watch } from 'vue';
import { tr } from '@jobs-vue/shell';
import { browser } from '@jobs-vue/shell/browser';

const props = defineProps({
  open: Boolean,
});
const emit = defineEmits(['close', 'navigate']);
const drawer = ref();
const appIcon = new URL('static/jobs.png', document.baseURI).href;
const menuItems = [
  ['user-info', '用户信息', 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2 10c.6-2.3 4.4-2.3 5 0m-2.5-4a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM15 9h3m-3 3h3m-3 3h2'],
  ['crash-log', '浏览器诊断', 'M10.3 4.7a2 2 0 0 1 3.4 0l7.4 12.5a2 2 0 0 1-1.7 3H4.6a2 2 0 0 1-1.7-3ZM12 9v4m0 3.5h.01'],
  ['recent', '最近使用', 'M3.1 12a8.9 8.9 0 1 1 2.6 6.3M3 7v5h5m4-5v5l3 2'],
  ['settings', '设置', 'm10 3-.6 2.5-2 .9-2.2-1.1L3 8.8l1.9 1.6-.1 2.3-2 1.4 1.9 3.8 2.4-.6 1.9 1.4.1 2.3h4.2l.4-2.5 2-.8 2.1 1.1 2.4-3.3-1.7-1.8.1-2.3 2-1.3-1.7-3.9-2.4.5-1.9-1.4-.1-2.3ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'],
  ['about', '关于', 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-1v5m0-8.5h.01'],
];
let previousFocus;
let touchStart;

function firstVisit() {
  const now = Date.now();
  try {
    const saved = Number(localStorage.getItem('jobs.vue.firstVisit'));
    if (saved > 0 && saved <= now) return new Date(saved);
    localStorage.setItem('jobs.vue.firstVisit', String(now));
  } catch {
    // The drawer header still displays the session date when browser storage is blocked.
  }
  return new Date(now);
}

const firstVisitParts = new Intl.DateTimeFormat('en', {
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
}).formatToParts(firstVisit());
const firstVisitFields = Object.fromEntries(firstVisitParts.map(({ type, value }) => [type, value]));
const installationDate = `${firstVisitFields.year}.${firstVisitFields.month}.${firstVisitFields.day} ${firstVisitFields.hour}:${firstVisitFields.minute}:${firstVisitFields.second}`;

function activate(event, route) {
  if (event.button || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  if (route === 'about') {
    browser.showToast({ title: tr('关于') });
    emit('close');
    return;
  }
  previousFocus = undefined;
  emit('navigate', route);
}

function handleKeys(event) {
  if (event.key === 'Escape') {
    event.preventDefault();
    emit('close');
  }
  if (event.key !== 'Tab') return;
  const actions = drawer.value.querySelectorAll('a, button');
  const first = actions[0];
  const last = actions[actions.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function startSwipe(event) {
  const touch = event.touches[0];
  touchStart = { x: touch.clientX, y: touch.clientY };
}

function finishSwipe(event) {
  if (!touchStart) return;
  const touch = event.changedTouches[0];
  const dx = touchStart.x - touch.clientX;
  const dy = Math.abs(touchStart.y - touch.clientY);
  touchStart = undefined;
  if (dx > 55 && dx > dy) emit('close');
}

watch(() => props.open, async (open) => {
  if (open) {
    previousFocus = document.activeElement;
    await nextTick();
    drawer.value?.querySelector('a')?.focus({ preventScroll: true });
  } else {
    await nextTick();
    previousFocus?.focus({ preventScroll: true });
    previousFocus = undefined;
  }
});
</script>

<template>
  <Transition name="demo-drawer">
    <div v-if="open" class="demo-drawer-layer" @keydown="handleKeys">
      <button type="button" tabindex="-1" class="demo-drawer-scrim" :aria-label="tr('关闭菜单')" @click="$emit('close')" />
      <aside id="demo-side-drawer" ref="drawer" class="demo-drawer-panel" role="dialog" aria-modal="true"
        :aria-label="tr('菜单')" @touchstart.passive="startSwipe" @touchend.passive="finishSwipe" @touchcancel="touchStart = undefined">
        <div class="demo-drawer-header">
          <img :src="appIcon" alt="" width="52" height="52" />
          <time>{{ installationDate }}</time>
        </div>
        <nav :aria-label="tr('菜单')">
          <template v-for="[route, label, icon] in menuItems" :key="route">
            <component :is="route === 'about' ? 'button' : 'a'" :href="route === 'about' ? undefined : '#' + route"
              :type="route === 'about' ? 'button' : undefined" class="demo-drawer-entry" @click="activate($event, route)">
              <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
                <path :d="icon" />
              </svg>
              <span>{{ tr(label) }}</span>
              <span class="demo-drawer-chevron" aria-hidden="true" />
            </component>
          </template>
        </nav>
      </aside>
    </div>
  </Transition>
</template>

<style scoped>
.demo-drawer-layer {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: grid;
  grid-template-columns: max(0px, calc((100% - var(--demo-shell-width, 100%)) / 2)) min(50%, 340px) 1fr;
}
.demo-drawer-scrim {
  position: absolute;
  inset: 0;
  width: 100%;
  border: 0;
  background: rgb(0 0 0 / 32%);
}
.demo-drawer-panel {
  position: relative;
  grid-column: 2;
  z-index: 1;
  background: var(--raised, Canvas);
  color: var(--text, CanvasText);
  overflow: auto;
  overscroll-behavior: contain;
  padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom);
  touch-action: pan-y;
}
.demo-drawer-header {
  display: grid;
  height: 110px;
  padding: 16px 8px 0;
  justify-items: center;
  align-content: start;
  gap: 8px;
}
.demo-drawer-header img { border-radius: 12px; }
.demo-drawer-header time { color: var(--muted, GrayText); font: 12px/1.2 ui-monospace, monospace; }
.demo-drawer-entry {
  display: grid;
  grid-template-columns: 21px 1fr 8px;
  align-items: center;
  gap: 11px;
  min-height: 64px;
  width: 100%;
  padding: 9px clamp(11px, 4vw, 19px);
  border: 0;
  background: transparent;
  color: inherit;
  text-align: start;
  text-decoration: none;
  font-size: 15px;
  overflow-wrap: anywhere;
}
.demo-drawer-entry svg { color: var(--accent); }
.demo-drawer-entry:active { background: var(--surface); }
.demo-drawer-entry:focus-visible { outline-offset: -3px; }
.demo-drawer-chevron {
  width: 7px;
  height: 7px;
  border: solid var(--muted);
  border-width: 1.5px 1.5px 0 0;
  transform: rotate(45deg);
  justify-self: end;
}
.demo-drawer-enter-active, .demo-drawer-leave-active { transition: opacity 220ms ease; }
.demo-drawer-enter-active .demo-drawer-panel, .demo-drawer-leave-active .demo-drawer-panel { transition: transform 220ms ease; }
.demo-drawer-enter-from, .demo-drawer-leave-to { opacity: 0; }
.demo-drawer-enter-from .demo-drawer-panel, .demo-drawer-leave-to .demo-drawer-panel { transform: translateX(-100%); }
@media (prefers-reduced-motion: reduce) {
  .demo-drawer-enter-active, .demo-drawer-leave-active,
  .demo-drawer-enter-active .demo-drawer-panel, .demo-drawer-leave-active .demo-drawer-panel { transition: none; }
}
</style>
