<script setup>
import { computed, defineAsyncComponent } from 'vue';
import { demoRoutes } from './src/index.js';

const demos = {
  timers: defineAsyncComponent(() => import('./src/Timers.vue')),
  timingGames: defineAsyncComponent(() => import('./src/TimingGames.vue')),
  indexedDB: defineAsyncComponent(() => import('./src/BrowserDatabase.vue')),
  input: defineAsyncComponent(() => import('./src/InputLabs.vue')),
  contacts: defineAsyncComponent(() => import('./src/ContactIndex.vue')),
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
const component = computed(() => demos[demoRoutes[props.entry.id]]);
</script>

<template>
  <component :is="component" v-if="component" :key="entry.id" :id="entry.id" />
</template>
