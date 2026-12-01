<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { prefs } from '@jobs-vue/shell';

const props = defineProps({
  text: { type: String, required: true },
  keyword: { type: String, default: '' },
  mode: { type: String, default: '' },
});
const viewport = ref(null);
const content = ref(null);
const viewportWidth = ref(0);
const contentWidth = ref(0);
const mode = computed(() => props.mode || prefs.listTextMode);
const overflow = computed(() => Math.max(0, contentWidth.value - viewportWidth.value));
const gap = 24;
const style = computed(() => ({
  '--text-scale': overflow.value ? Math.max(.5, viewportWidth.value / contentWidth.value) : 1,
  '--full-travel': `${-(contentWidth.value + gap)}px`,
  '--overflow-travel': `${-overflow.value}px`,
  '--loop-duration': `${Math.max(2, (contentWidth.value + gap) / 36)}s`,
  '--bounce-duration': `${Math.max(1.8, overflow.value / 32 + .6)}s`,
  '--loop-gap': `${gap}px`,
}));
const fragments = computed(() => {
  const keyword = props.keyword.trim();
  if (!keyword) return [props.text];
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return props.text.split(new RegExp(`(${escaped})`, 'igu'));
});
let observer;

function measure() {
  viewportWidth.value = viewport.value.clientWidth;
  contentWidth.value = content.value.offsetWidth;
}

onMounted(() => {
  observer = new ResizeObserver(measure);
  observer.observe(viewport.value);
  observer.observe(content.value);
  measure();
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <span ref="viewport" class="list-text-viewport" :class="[mode, { scrolling: overflow > 1 }]" :style="style">
    <span class="list-text-track">
      <span ref="content" class="list-text-content">
        <template v-for="(part, index) in fragments" :key="index"><mark v-if="index % 2">{{ part }}</mark><template v-else>{{ part }}</template></template>
      </span>
      <span v-if="mode === 'continuous' && overflow > 1" class="list-text-copy" aria-hidden="true">
        <template v-for="(part, index) in fragments" :key="index"><mark v-if="index % 2">{{ part }}</mark><template v-else>{{ part }}</template></template>
      </span>
    </span>
  </span>
</template>

<style scoped>
.list-text-viewport {
  display: block;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
}
.list-text-track {
  position: relative;
  display: block;
  width: max-content;
}
.list-text-content {
  display: inline-block;
}
.list-text-copy {
  position: absolute;
  top: 0;
  left: calc(100% + var(--loop-gap));
}
.list-text-viewport mark {
  background: var(--search-highlight-bg, #f4d35d);
  color: var(--search-highlight-text, #191919);
  border-radius: 2px;
}
.wrap { white-space: normal; overflow-wrap: anywhere; }
.wrap .list-text-track, .wrap .list-text-content { display: inline; }
.tailTruncation {
  text-overflow: ellipsis;
}
.tailTruncation .list-text-track,
.tailTruncation .list-text-content {
  display: inline;
}
.scaleToFit .list-text-track {
  transform: scale(var(--text-scale));
  transform-origin: left center;
}
.continuous.scrolling .list-text-track {
  animation: list-text-loop var(--loop-duration) linear 650ms infinite;
}
.pingPong.scrolling .list-text-track {
  animation: list-text-bounce var(--bounce-duration) ease-in-out 500ms infinite alternate;
}
@keyframes list-text-loop {
  to { transform: translateX(var(--full-travel)); }
}
@keyframes list-text-bounce {
  12% { transform: translateX(0); }
  88%, 100% { transform: translateX(var(--overflow-travel)); }
}
@media (prefers-reduced-motion: reduce) {
  .continuous .list-text-track,
  .pingPong .list-text-track {
    animation: none;
  }
  .continuous,
  .pingPong {
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .continuous .list-text-track,
  .pingPong .list-text-track {
    width: auto;
  }
  .list-text-copy {
    display: none;
  }
}
</style>
