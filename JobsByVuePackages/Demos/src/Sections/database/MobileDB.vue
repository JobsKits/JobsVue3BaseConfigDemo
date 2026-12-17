<script setup>
import { loadDemo } from '@jobs/mobile-db';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { locale } from '@jobs-vue/shell';

const host = ref(null);
let dispose;
let mount;
function render() {
  if (!host.value || !mount) return;
  dispose?.();
  dispose = mount(host.value, 'Vue3', locale.value);
}
onMounted(async () => {
  try {
    ({ mount } = await loadDemo());
    render();
  } catch (error) {
    if (host.value) host.value.textContent = 'JobsMobileDB · ' + error.message;
  }
});
watch(locale, render);
onBeforeUnmount(() => dispose?.());
</script>

<template>
  <div ref="host"></div>
</template>
