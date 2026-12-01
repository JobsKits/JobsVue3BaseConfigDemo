<script setup>
import { onBeforeUnmount, ref } from 'vue';
import { translateCatalogText } from '@jobs-vue/catalog';
import { locale, tr } from '@jobs-vue/shell';
import DemoList from './DemoList.vue';
import DemoListText from './DemoListText.vue';

const props = defineProps({
  groups: { type: Array, required: true },
  expanded: { type: Set, required: true },
  groupNumber: { type: Function, required: true },
  query: { type: String, default: '' },
  sortable: Boolean,
});
const emit = defineEmits(['toggle', 'open', 'pin', 'move']);
const sorting = ref('');
const dropTarget = ref('');
const dragging = ref(false);
let holdTimer;
let pointerOrigin;
let ignoreClickUntil = 0;

function startHold(event, id) {
  if (!props.sortable || id === 'other' || event.button !== 0) return;
  pointerOrigin = { x: event.clientX, y: event.clientY };
  holdTimer = window.setTimeout(() => {
    sorting.value = sorting.value === id ? '' : id;
    ignoreClickUntil = Date.now() + 550;
  }, 500);
}

function clearHold() {
  window.clearTimeout(holdTimer);
  pointerOrigin = undefined;
}

function moveHold(event) {
  if (pointerOrigin && Math.hypot(event.clientX - pointerOrigin.x, event.clientY - pointerOrigin.y) > 8) clearHold();
}

function toggle(id) {
  if (Date.now() < ignoreClickUntil) return;
  sorting.value = '';
  emit('toggle', id);
}

function moveOne(id, delta) {
  const index = props.groups.findIndex((group) => group.id === id);
  const target = props.groups[index + delta];
  if (target && target.id !== 'other') emit('move', id, target.id);
}

function startDrag(event) {
  if (event.button !== 0) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  dragging.value = true;
}

function updateDropTarget(event) {
  if (!dragging.value) return;
  const card = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-catalog-group]');
  dropTarget.value = card?.dataset.catalogGroup ?? '';
}

function stopDrag(commit) {
  if (dragging.value && commit && dropTarget.value) emit('move', sorting.value, dropTarget.value);
  dropTarget.value = '';
  dragging.value = false;
}

onBeforeUnmount(clearHold);
</script>

<template>
  <section v-for="(group, index) in groups" :key="group.id" class="catalog-card"
    :data-catalog-group="group.id" :class="{ 'group-drop-target': dropTarget === group.id && group.id !== 'other', 'group-sorting': sorting === group.id }">
    <h2>
      <button type="button" class="group-header" :aria-expanded="expanded.has(group.id)" :aria-controls="'entries-' + group.id"
        @click="toggle(group.id)"
        @pointerdown="startHold($event, group.id)" @pointermove="moveHold" @pointerup="clearHold" @pointercancel="clearHold" @pointerleave="clearHold"
        @contextmenu="sortable && group.id !== 'other' && ($event.preventDefault(), sorting = group.id)"
        @keydown.alt.up.prevent="sortable && moveOne(group.id, -1)" @keydown.alt.down.prevent="sortable && moveOne(group.id, 1)">
        <span v-if="groupNumber(group.id) !== null" class="group-number" aria-hidden="true">{{ groupNumber(group.id) }}</span>
        <span class="group-copy">
          <span class="group-main-line">
            <DemoListText :text="translateCatalogText(group.title, locale)" :keyword="query" mode="wrap" />
            <span class="group-count">({{ group.children.length }})</span>
          </span>
          <small>{{ group.children.length }} Demo · {{ tr(expanded.has(group.id) ? '已展开' : '点击展开') }}</small>
        </span>
        <span class="row-chevron" :class="{ 'chevron-down': expanded.has(group.id) }" aria-hidden="true"></span>
      </button>
    </h2>
    <div v-if="sorting === group.id" class="order-tools">
      <button class="small-button" :aria-label="tr('上移')" :disabled="index === 0" @click="moveOne(group.id, -1)">↑</button>
      <button class="small-button" :aria-label="tr('下移')" :disabled="!groups[index + 1] || groups[index + 1].id === 'other'" @click="moveOne(group.id, 1)">↓</button>
      <button class="small-button group-grip" :aria-label="tr('上下拖动')" tabindex="-1"
        @pointerdown="startDrag" @pointermove="updateDropTarget" @pointerup="stopDrag(true)" @pointercancel="stopDrag(false)">☰</button>
      <button class="small-button" @click="sorting = ''">{{ tr('完成') }}</button>
    </div>
    <DemoList v-if="expanded.has(group.id)" :id="'entries-' + group.id" :entries="group.children" :query="query" catalog-rows pin-actions @open="(...args) => emit('open', ...args)" @pin="emit('pin', $event)" />
  </section>
</template>
