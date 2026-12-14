<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { JobsMediaSourceSheet } from '@jobs-vue/media-source-sheet';
import { mountGridDemo, mountMomentsDemo } from '@jobs-vue/media-grid/demo';
import '@jobs-vue/media-grid/style.css';
import { bt } from '../shared/business.js';

const props = defineProps({ id: { type: String, required: true } });
const host = ref(null);
const menuOpen = ref(false);
let onSource;
let cleanup;

const local = file => import.meta.env.BASE_URL + 'static/' + file;
const assets = [
  { id: 'photo', kind: 'image', src: local('splash.jpg') },
  { id: 'clip', kind: 'video', src: local('splash-local.mp4') },
  { id: 'gif', kind: 'animated', src: local('splash-local.gif') },
  { id: 'mark', kind: 'image', src: local('jobs.png') },
];

function requestSource(pick) {
  onSource = pick;
  menuOpen.value = true;
}

function dismissSource() {
  menuOpen.value = false;
  onSource = undefined;
}

function chooseSource(source) {
  const pick = onSource;
  dismissSource();
  pick?.(source);
}

onMounted(() => {
  const mount = props.id === 'JobsMediaGridDemoVC' ? mountGridDemo : mountMomentsDemo;
  cleanup = mount(host.value, { t: bt, assets, requestSource });
});
onBeforeUnmount(() => {
  dismissSource();
  cleanup?.();
});
</script>

<template>
  <section class="lab">
    <div ref="host" />
    <JobsMediaSourceSheet :open="menuOpen" :gallery="bt('相册')" :camera="bt('相机')" :cancel="bt('取消')"
      @choose="chooseSource" @dismiss="dismissSource" />
  </section>
</template>
