<script setup>
import { computed, onBeforeUnmount, ref } from 'vue';
import { canonicalDemoID, translateCatalogText } from '@jobs-vue/catalog';
import { locale, prefs, tr } from '@jobs-vue/shell';
import DemoListText from './DemoListText.vue';

const props = defineProps({
  entries: { type: Array, required: true },
  query: { type: String, default: '' },
  pinActions: Boolean,
  catalogRows: Boolean,
  subtitle: Function,
});
const emit = defineEmits(['open', 'pin']);
const reveal = ref('');
const text = (value) => translateCatalogText(value ?? '', locale.value);
const subtitleText = (item) => props.subtitle ? props.subtitle(item) : text(item.subtitle);
const pinned = computed(() => new Set(prefs.pinned.map(canonicalDemoID)));
const icons = {
  JobsMicroApplicationDemoVC: '♧', JobsMultiSessionDemoVC: '⊞', JobsMPaaSDemoVC: '♧',
  JobsSandboxDemoVC: '◈', JobsPWADemoVC: '✥', IndexedDBDemo: '▤',
};
let touchStart;
let pressTimer;
let ignoreClickUntil = 0;

function startTouch(event, id) {
  touchStart = event.touches[0];
  pressTimer = window.setTimeout(() => {
    reveal.value = id;
    ignoreClickUntil = Date.now() + 450;
  }, 520);
}

function moveTouch(event) {
  if (!touchStart) return;
  const touch = event.touches[0];
  if (Math.hypot(touch.clientX - touchStart.clientX, touch.clientY - touchStart.clientY) > 10) {
    window.clearTimeout(pressTimer);
  }
}

function cancelTouch() {
  window.clearTimeout(pressTimer);
  touchStart = undefined;
}

onBeforeUnmount(cancelTouch);

function openItem(event, id) {
  if (reveal.value === id) {
    event.preventDefault();
    if (Date.now() >= ignoreClickUntil) reveal.value = '';
    return;
  }
  emit('open', event, id);
}

function touchEnd(event, id) {
  if (!touchStart) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - touchStart.clientX;
  const dy = touch.clientY - touchStart.clientY;
  cancelTouch();
  if (Math.abs(dx) < 28 || Math.abs(dx) <= Math.abs(dy)) return;
  reveal.value = dx < 0 ? id : '';
}
</script>

<template>
  <ul class="result-list">
    <li v-for="item in entries" :key="item.id" :class="{ 'action-open': reveal === item.id }"
      @touchstart.passive="pinActions && startTouch($event, item.id)"
      @touchmove.passive="pinActions && moveTouch($event)"
      @touchend.passive="pinActions && touchEnd($event, item.id)"
      @touchcancel="cancelTouch"
      @contextmenu="pinActions && ($event.preventDefault(), reveal = item.id)">
      <span v-if="catalogRows" class="demo-row-icon" aria-hidden="true">{{ icons[item.id] || '◇' }}</span>
      <a class="demo-link" :href="'#demo/' + encodeURIComponent(item.id)" @click="openItem($event, item.id)">
        <DemoListText class="demo-name" :text="text(item.title)" :keyword="query" />
        <DemoListText v-if="subtitleText(item)" class="demo-subtitle"
          :text="subtitleText(item)" :keyword="query" />
      </a>
      <button v-if="pinActions" class="pin row-action" :aria-label="tr(pinned.has(item.id) ? '取消置顶' : '置顶') + ' ' + text(item.title)"
        :aria-pressed="pinned.has(item.id)" @click="emit('pin', item.id); reveal = ''">
        <span v-if="reveal === item.id">{{ tr(pinned.has(item.id) ? '取消置顶' : '置顶') }}</span>
        <span v-else aria-hidden="true">{{ pinned.has(item.id) ? '⊖' : '⌖' }}</span>
      </button>
      <span class="row-chevron demo-chevron" aria-hidden="true"></span>
    </li>
  </ul>
</template>
