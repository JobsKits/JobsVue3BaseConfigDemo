<script setup>
import { computed, onBeforeUnmount, ref, watch, watchEffect } from 'vue';

const props = defineProps({ open: Boolean, model: Object, config: Object, labels: Object });
const emit = defineEmits(['dismiss', 'open']);
const dialog = ref(null);
const selected = ref([]);
const pending = ref([]);
const revealed = ref();
const menu = ref();
let gesture;
let timer;
let suppressTap = false;

watchEffect(() => {
  if (!dialog.value || props.open === dialog.value.open) return;
  if (props.open) dialog.value.showModal();
  else dialog.value.close();
}, { flush: 'post' });

onBeforeUnmount(() => clearTimeout(timer));
function start(item, event) {
  suppressTap = false;
  gesture = { x: event.clientX, y: event.clientY };
  if (props.config.longPress && !editing.value) {
    clearTimeout(timer);
    timer = setTimeout(() => hold(item), 500);
  }
}
function move(event) {
  if (gesture && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 10) clearTimeout(timer);
}
function cancelGesture() {
  clearTimeout(timer);
  gesture = undefined;
}
function end(item, event) {
  const previous = gesture;
  cancelGesture();
  if (!previous || editing.value) return;
  const distance = event.clientX - previous.x;
  if (Math.abs(distance) < 28 || Math.abs(distance) < Math.abs(event.clientY - previous.y)) return;
  suppressTap = true;
  revealed.value = distance < 0 ? item.id : undefined;
}
function hold(item) {
  if (!props.config.longPress || editing.value) return;
  suppressTap = true;
  revealed.value = undefined;
  menu.value = item;
}


const editing = ref(false);
const rows = computed(() => [
  ...props.model.entries.filter(item => item.pinned),
  ...props.model.entries.filter(item => !item.pinned),
]);
const visibleSelection = computed(() => selected.value.filter(id => rows.value.some(item => item.id === id)));
watch([() => props.open, () => props.config.checkboxes], () => {
  editing.value = false;
  selected.value = [];
  pending.value = [];
  revealed.value = undefined;
  menu.value = undefined;
});

function toggleEdit() {
  editing.value = !editing.value;
  selected.value = [];
  revealed.value = undefined;
}
function openItem(item) {
  if (suppressTap) {
    suppressTap = false;
    return;
  }
  if (revealed.value !== undefined) {
    revealed.value = undefined;
    return;
  }
  if (editing.value) {
    selected.value = selected.value.includes(item.id)
      ? selected.value.filter(id => id !== item.id)
      : [...selected.value, item.id];
  } else {
    emit('open', item);
  }
}
function requestDelete(ids) {
  menu.value = undefined;
  revealed.value = undefined;
  pending.value = [...ids];
}
function deleteConfirmed() {
  const ids = pending.value;
  pending.value = [];
  props.model.byDeleting(ids);
  selected.value = selected.value.filter(id => !ids.includes(id));
}
function togglePin(item) {
  props.model.byPinning(item.id, !item.pinned);
  menu.value = undefined;
}
function actionsFor(item) {
  const erase = {
    label: props.labels.delete, icon: '🗑︎', destructive: true,
    run: () => requestDelete([item.id]),
  };
  return props.config.swipeActions?.(item, erase) ?? [erase];
}
function runAction(action) {
  revealed.value = undefined;
  action.run();
}
</script>

<template>
  <dialog ref="dialog" class="advanced-list-dialog" :aria-label="labels.title"
    @cancel.prevent="emit('dismiss')" @click.self="emit('dismiss')">
    <div class="advanced-list-body">
      <div class="advanced-list-toolbar">
        <button v-if="config.checkboxes" class="advanced-icon" :aria-label="editing ? labels.done : labels.edit" @click="toggleEdit">{{ editing ? '✓' : '✎' }}</button>
        <span v-else />
        <span class="advanced-list-toolbar-title">{{ labels.title }}</span>
        <button v-if="editing" class="advanced-icon advanced-delete" :aria-label="labels.delete"
          :disabled="!visibleSelection.length" @click="requestDelete(visibleSelection)">🗑︎</button>
        <span v-else />
      </div>
      <div class="advanced-list-scroll">
        <span v-if="!rows.length" class="advanced-list-empty">{{ labels.empty }}</span>
        <div v-else class="advanced-list-cells" :class="{ grid: config.grid }">
          <div v-for="item in rows" :key="item.id" class="advanced-list-cell">
            <div v-if="revealed === item.id && actionsFor(item).length" class="advanced-list-swipe" style="overflow-x: auto" :style="{ width: Math.min(actionsFor(item).length * 60, 260) + 'px', maxWidth: '72%' }">
              <div class="advanced-list-actions">
                <button v-for="action in actionsFor(item)" :key="action.label" class="advanced-icon"
                  :class="{ 'advanced-delete': action.destructive }" :aria-label="action.label"
                  @click="runAction(action)">{{ action.icon }}</button>
              </div>
            </div>
            <button class="advanced-list-content" :class="{ open: revealed === item.id && actionsFor(item).length }"
              :style="revealed === item.id ? { transform: 'translateX(max(-72%, -' + Math.min(actionsFor(item).length * 60, 260) + 'px))' } : undefined"
              :aria-pressed="editing ? selected.includes(item.id) : undefined" @pointerdown="start(item, $event)" @pointermove="move" @pointerup="end(item, $event)" @pointercancel="cancelGesture" @contextmenu.prevent="hold(item)" @click="openItem(item)">
              <span v-if="editing" class="advanced-check" :class="{ checked: selected.includes(item.id) }"
                aria-hidden="true">{{ selected.includes(item.id) ? '✓' : '' }}</span>
              <span v-if="item.pinned" aria-hidden="true">📌</span>
              <slot name="cell" :item="item">{{ item.title }}</slot>
            </button>
          </div>
        </div>
      </div>
      <div class="advanced-list-footer"><slot name="footer" /></div>
      <div v-if="pending.length" class="advanced-list-prompt-mask" @click="pending = []">
        <div class="advanced-list-prompt" role="alertdialog" :aria-label="labels.confirm" @click.stop>
          <span>{{ labels.confirm }}</span>
          <div class="advanced-list-prompt-actions">
            <button class="advanced-delete" @click="deleteConfirmed">{{ labels.delete }}</button>
            <button @click="pending = []">{{ labels.cancel }}</button>
          </div>
        </div>
      </div>
      <div v-if="menu" class="advanced-list-prompt-mask" @pointerdown.self="menu = undefined">
        <div class="advanced-list-prompt advanced-list-menu" role="menu" @click.stop>
          <button @click="requestDelete([menu.id])">{{ labels.delete }}</button>
          <button @click="togglePin(menu)">{{ menu.pinned ? labels.unpin : labels.pin }}</button>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.advanced-list-dialog { width: min(calc(100% - 24px), 600px); padding: 0; border: 1px solid var(--border, #bbb); border-radius: 16px; background: var(--surface, #fff); color: var(--text, #202020); }
.advanced-list-dialog::backdrop, .advanced-list-mask { background: var(--overlay, #0008); }
.advanced-list-mask { position: fixed; inset: 0; z-index: 200; display: flex; align-items: center; justify-content: center; }
.advanced-list-body { position: relative; display: flex; flex-direction: column; height: 80vh; max-height: 680px; overflow: hidden; }
.advanced-list-toolbar { display: grid; grid-template-columns: 48px minmax(0, 1fr) 48px; align-items: center; gap: 4px; padding: 8px; text-align: center; border-bottom: 1px solid var(--border, #bbb); }
.advanced-list-toolbar-title { min-width: 0; font-weight: 600; }
.advanced-list-body button { box-sizing: border-box; margin: 0; border: 0; color: var(--text, #222); background: var(--surface, #fff); font: inherit; cursor: pointer; }
.advanced-list-body .advanced-icon { display: flex; align-items: center; justify-content: center; width: 44px; min-height: 44px; padding: 0; border-radius: 10px; font-size: 20px; line-height: 1; }
.advanced-list-body button::after { border: 0; }
.advanced-list-body button.advanced-delete { color: #fff; background: #b3261e; }
.advanced-list-body button.advanced-delete:disabled { opacity: .55; }
.advanced-list-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; }
.advanced-list-cells { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; background: var(--border, #bbb); }
.advanced-list-cells.grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; padding: 4px; }
.advanced-list-cell { position: relative; min-width: 0; overflow: hidden; }
.advanced-list-swipe { position: absolute; top: 0; bottom: 0; right: 0; width: min(72%, 260px); white-space: nowrap; }
.advanced-list-actions { display: flex; height: 100%; min-height: 44px; }
.advanced-list-actions > button { flex: 0 0 60px; border-radius: 0; height: 100%; }
.advanced-list-actions > button:first-child { margin-left: auto; }
.advanced-list-content { position: relative; z-index: 1; touch-action: pan-y; display: flex; align-items: center; gap: 8px; width: 100%; min-height: 60px; padding: 8px 12px; text-align: left; border-radius: 0; transition: transform 150ms ease-out; }
.advanced-list-content.open { transform: translateX(calc(-100% * var(--advanced-swipe-ratio, .72))); }
.advanced-list-content .advanced-check { flex: 0 0 22px; width: 22px; height: 22px; border-radius: 50%; border: 1px solid currentColor; text-align: center; line-height: 20px; }
.advanced-list-content .advanced-check.checked { color: #16763a; background: #edf9ef; border-color: #16763a; }
.advanced-list-footer { display: flex; justify-content: center; gap: 8px; padding: 8px 12px; border-top: 1px solid var(--border, #bbb); }
.advanced-list-footer button { padding: 10px 14px; border-radius: 8px; }
.advanced-list-prompt-mask { position: absolute; inset: 0; z-index: 2; display: flex; align-items: center; justify-content: center; padding: 16px; background: var(--overlay, #0008); }
.advanced-list-prompt { width: min(100%, 320px); padding: 16px; border-radius: 12px; background: var(--surface, #fff); }
.advanced-list-prompt-actions { display: flex; justify-content: space-between; gap: 12px; margin-top: 12px; }
.advanced-list-prompt-actions button { min-width: 76px; padding: 12px; border-radius: 8px; }
.advanced-list-menu button { width: 100%; padding: 12px; text-align: left; }
.advanced-list-empty { display: block; padding: 24px; text-align: center; }
@media (prefers-reduced-motion: reduce) { .advanced-list-content { transition: none; } }
</style>
