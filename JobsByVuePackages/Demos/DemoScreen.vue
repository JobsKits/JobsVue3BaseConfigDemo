<script setup>
import { computed, defineAsyncComponent } from 'vue';
import { demoRoutes, supportsDemo } from './src/index.js';

const demos = {
  timers: defineAsyncComponent(() => import('./src/Timers.vue')),
  timingGames: defineAsyncComponent(() => import('./src/TimingGames.vue')),
  storage: defineAsyncComponent(() => import('./src/StorageLab.vue')),
  input: defineAsyncComponent(() => import('./src/InputLabs.vue')),
  business: defineAsyncComponent(() => import('./src/BusinessLab.vue')),
  containers: defineAsyncComponent(() => import('./src/ContainerLab.vue')),
  network: defineAsyncComponent(() => import('./src/NetworkLab.vue')),
  tools: defineAsyncComponent(() => import('./src/ToolsLab.vue')),
  examples: defineAsyncComponent(() => import('./src/UtilityExamples.vue')),
  barcode: defineAsyncComponent(() => import('./src/BarcodeDemo.vue')),
  controls: defineAsyncComponent(() => import('./src/Controls.vue')),
  moreControls: defineAsyncComponent(() => import('./src/MoreControls.vue')),
};
const props = defineProps({ entry: { type: Object, required: true } });
const component = computed(() => supportsDemo(props.entry.id) ? demos[demoRoutes[props.entry.id]] : undefined);
</script>

<template>
  <component :is="component" v-if="component" :key="entry.id" :id="entry.id" />
  <div v-else class="missing-demo">
    <span>此 Demo 的浏览器交互待移植</span>
    <span class="source">{{ entry.swiftType || entry.id }}</span>
  </div>
</template>

<style scoped>
.missing-demo { display: flex; flex-direction: column; gap: 8px; align-items: center; text-align: center; padding: 70px 20px; color: var(--text, #17181b); font-size: 18px; }
.source { color: var(--muted, #585b65); font-size: 13px; overflow-wrap: anywhere; }
</style>
