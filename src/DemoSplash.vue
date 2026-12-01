<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { prefs, tr } from '@jobs-vue/shell';

const emit = defineEmits(['finish']);
const dialog = ref(null);
const seconds = ref(5);
const asset = (name) => `${import.meta.env.BASE_URL}static/${name}`;
const content = prefs.splashContent;
const video = content === 'localVideo' || content === 'remoteVideo';
const localVideo = asset('splash-local.mp4');
const videoSource = ref(content === 'remoteVideo'
  ? 'https://raw.githubusercontent.com/JobsKits/JobsSwiftBaseConfigDemo/main/JobsSwiftBaseConfigDemo/%E5%85%B6%E4%BB%96/Resources/%E8%A7%86%E9%A2%91/welcome_video.mp4'
  : localVideo);
const imageSource = content === 'localGIF' ? asset('splash-local.gif')
  : content === 'remoteImage' ? 'https://picsum.photos/1242/2688.jpg' : '';
const mediaReady = ref(false);
let timer;

function recoverVideo() {
  mediaReady.value = false;
  if (videoSource.value !== localVideo) videoSource.value = localVideo;
}

function finish() {
  window.clearInterval(timer);
  emit('finish');
}

onMounted(() => {
  dialog.value.showModal();
  const deadline = performance.now() + 5000;
  timer = window.setInterval(() => {
    seconds.value = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
    if (seconds.value === 0) finish();
  }, 100);
});
onBeforeUnmount(() => window.clearInterval(timer));
</script>

<template>
  <dialog ref="dialog" class="demo-splash" :aria-label="tr('启动开屏')" @cancel.prevent="finish">
    <img class="splash-media" :src="asset('splash.jpg')" alt="" />
    <video v-if="video" :key="videoSource" class="splash-media" :class="{ shown: mediaReady }" :src="videoSource"
      autoplay muted playsinline loop aria-hidden="true" @playing="mediaReady = true" @error="recoverVideo" />
    <img v-else-if="imageSource" class="splash-media" :class="{ shown: mediaReady }" :src="imageSource" alt=""
      @load="mediaReady = true" />
    <a class="splash-action" href="https://www.baidu.com" target="_blank" rel="noopener noreferrer" :aria-label="tr('开屏详情')"
      @click="finish" />
    <button class="splash-skip" type="button" autofocus @click="finish">{{ tr('跳过') }} {{ seconds }}</button>
  </dialog>
</template>

<style scoped>
.demo-splash {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  overflow: hidden;
  background: #171717;
}
.splash-media,
.splash-action {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.splash-media + .splash-media {
  opacity: 0;
}
.splash-media.shown {
  opacity: 1;
}
.splash-action:focus-visible {
  outline-offset: -4px;
}
.splash-skip {
  position: absolute;
  top: calc(env(safe-area-inset-top) + 12px);
  right: calc(env(safe-area-inset-right) + 16px);
  min-width: 74px;
  min-height: 44px;
  padding: 6px 12px;
  border: 1px solid #fff8;
  border-radius: 999px;
  background: #141414ba;
  color: #fff;
  font-variant-numeric: tabular-nums;
}
</style>
