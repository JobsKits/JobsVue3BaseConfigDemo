<script setup>
import { computed, defineAsyncComponent } from 'vue';
import { demoRoutes } from './src/index.js';

const demos = {
  timers: defineAsyncComponent(() => import('./src/Sections/timers/Timers.vue')),
  timingGames: defineAsyncComponent(() => import('./src/Sections/shared/TimingGames.vue')),
  mobileDB: defineAsyncComponent(() => import('./src/Sections/database/MobileDB.vue')),
  indexedDB: defineAsyncComponent(() => import('./src/Sections/database/BrowserDatabase.vue')),
  input: defineAsyncComponent(() => import('./src/Sections/shared/InputLabs.vue')),
  contacts: defineAsyncComponent(() => import('./src/Sections/system-ui/ContactIndex.vue')),
  business: defineAsyncComponent(() => import('./src/Sections/shared/BusinessLab.vue')),
  containers: defineAsyncComponent(() => import('./src/Sections/micro-apps/ContainerLab.vue')),
  network: defineAsyncComponent(() => import('./src/Sections/networking/NetworkLab.vue')),
  tools: defineAsyncComponent(() => import('./src/Sections/utilities/ToolsLab.vue')),
  examples: defineAsyncComponent(() => import('./src/Sections/shared/UtilityExamples.vue')),
  barcode: defineAsyncComponent(() => import('./src/Sections/utilities/BarcodeDemo.vue')),
  mediaGrid: defineAsyncComponent(() => import('./src/Sections/basic-navigation/MediaGridDemo.vue')),
  controls: defineAsyncComponent(() => import('./src/Sections/shared/Controls.vue')),
  moreControls: defineAsyncComponent(() => import('./src/Sections/shared/MoreControls.vue')),
};
const props = defineProps({ entry: { type: Object, required: true } });
const component = computed(() => demos[demoRoutes[props.entry.id]]);
</script>

<template>
  <component :is="component" v-if="component" :key="entry.id" :id="entry.id" />
</template>
