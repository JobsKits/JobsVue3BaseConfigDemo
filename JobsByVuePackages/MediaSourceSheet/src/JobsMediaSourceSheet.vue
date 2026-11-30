<script setup>
import { ref, watchEffect } from 'vue';

const props = defineProps({
    open: Boolean,
    gallery: { type: String, required: true },
    camera: { type: String, required: true },
    cancel: { type: String, required: true },
});
const emit = defineEmits(['choose', 'dismiss']);
const dialog = ref(null);

watchEffect(() => {
    const open = props.open;
    if (!dialog.value || open === dialog.value.open) return;
    if (open) dialog.value.showModal();
    else dialog.value.close();
}, { flush: 'post' });
</script>

<template>
  <dialog ref="dialog" class="source-sheet" :aria-label="gallery + ' / ' + camera"
    @cancel.prevent="emit('dismiss')" @click.self="emit('dismiss')">
    <div class="source-group">
      <button type="button" @click="emit('choose', 'gallery')"><span aria-hidden="true">▧</span>{{ gallery }}</button>
      <button type="button" @click="emit('choose', 'camera')"><span aria-hidden="true">📷</span>{{ camera }}</button>
    </div>
    <button type="button" class="source-cancel" @click="emit('dismiss')">{{ cancel }}</button>
  </dialog>
</template>

<style scoped>
.source-sheet { position: fixed; inset: auto 0 max(12px, env(safe-area-inset-bottom)); width: min(calc(100% - 32px), 420px); margin: 0 auto; padding: 0; overflow: visible; border: 0; color: var(--text); background: transparent; }
.source-sheet[open] { animation: source-enter 220ms ease-out; }
.source-sheet::backdrop { background: var(--overlay, #0008); }
.source-group { overflow: hidden; border-radius: 14px; background: var(--surface, #fff); }
.source-sheet button { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; min-height: 50px; padding: 10px 14px; border: 0; border-radius: 0; background: var(--surface, #fff); color: var(--text, #141414); font: inherit; cursor: pointer; }
.source-group button + button { border-top: 1px solid var(--border, #aaa); }
.source-sheet button.source-cancel { margin-top: 8px; border-radius: 14px; background: #b3261e; color: #fff; }
@keyframes source-enter { from { transform: translateY(100%); } }
@media (prefers-reduced-motion: reduce) { .source-sheet[open] { animation: none; } }
</style>
