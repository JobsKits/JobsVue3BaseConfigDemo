<script setup>
import { JobsMediaSourceSheet } from '@jobs-vue/media-source-sheet';
import { browser } from '@jobs-vue/shell/browser';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import avatarOne from '../../business-assets/avatar-01.png';
import avatarTwo from '../../business-assets/avatar-02.png';
import avatarThree from '../../business-assets/avatar-03.png';
import avatarFour from '../../business-assets/avatar-04.png';
import sampleClip from '../../business-assets/avatar-history-sample.mp4';
import { bt } from './business.js';

const media = ref([avatarOne, avatarTwo, avatarThree, avatarFour, sampleClip].map((src, index) => ({
    id: index, src, video: index === 4, local: false,
})));
const current = ref(media.value[0]);
const expanded = ref(false);
const page = ref(0);
const menuOpen = ref(false);
const visible = ref(true);
const muted = ref(true);
const waiting = ref(true);
const fileInput = ref(null);
const activeVideo = computed(() => {
    const active = media.value[page.value];
    return expanded.value && !menuOpen.value && visible.value && active?.video ? active : null;
});
const autoPage = computed(() => visible.value && !menuOpen.value && !media.value.some(item => item.video));
let nextId = media.value.length;
let touchStart = null;
let dragged = false;
let galleryPicker = true;

watch(activeVideo, () => {
    muted.value = true;
    waiting.value = true;
});
function syncVisibility() {
    visible.value = !document.hidden;
}
onMounted(() => {
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
});
onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', syncVisibility);
    for (const item of media.value) {
        if (item.local) URL.revokeObjectURL(item.src);
    }
});

function start(event) {
    touchStart = { x: event.clientX, y: event.clientY };
    dragged = false;
}
function end(event) {
    if (touchStart == null) return;
    const distanceX = event.clientX - touchStart.x;
    const distance = event.clientY - touchStart.y;
    touchStart = null;
    if (expanded.value && Math.abs(distanceX) >= 50 && Math.abs(distanceX) > Math.abs(distance)) {
        dragged = true;
        page.value = Math.max(0, Math.min(media.value.length - 1, page.value - Math.sign(distanceX)));
        return;
    }
    if (Math.abs(distance) < Math.abs(distanceX)) return;
    if (Math.abs(distance) < 50) return;
    dragged = true;
    expanded.value = distance > 0;
    if (expanded.value) page.value = 0;
}
function openMenu() {
    if (!dragged) menuOpen.value = true;
    dragged = false;
}
function choose(source) {
    menuOpen.value = false;
    const input = fileInput.value;
    if (!input) return;
    galleryPicker = source === 'gallery';
    input.value = '';
    input.accept = galleryPicker ? 'image/*,video/*' : 'image/*';
    if (galleryPicker) input.removeAttribute('capture');
    else input.setAttribute('capture', 'user');
    input.click();
}
function addFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const video = file.type.startsWith('video/') ||
        (galleryPicker && /\.(mp4|m4v|mov|webm|avi|mkv)$/i.test(file.name));
    const item = { id: nextId++, src: URL.createObjectURL(file), video, local: true };
    current.value = item;
    media.value = [item, ...media.value];
    page.value = 0;
}
function removeCurrentPage() {
    const item = media.value[page.value];
    if (!item || item.id === current.value.id) return;
    browser.showModal({
        title: bt('删除头像'),
        content: bt('从头像历史移除这张图片或视频？'),
        success: result => {
            if (!result.confirm) return;
            if (item.local) URL.revokeObjectURL(item.src);
            media.value = media.value.filter(entry => entry.id !== item.id);
            page.value = Math.min(page.value, media.value.length - 1);
        },
    });
}
</script>

<template>
  <section class="lab avatar-carousel" @pointerdown="start" @pointerup="end" @pointercancel="touchStart = null">
    <button v-if="!expanded" type="button" class="avatar-trigger" :aria-label="bt('编辑头像')" aria-haspopup="dialog"
      @click="openMenu" @keydown.down.prevent="expanded = true; page = 0" @keydown.up.prevent="expanded = false">
      <img class="large-avatar" :src="current.video ? avatarOne : current.src" alt="" />
    </button>
    <BrowserCarousel v-else class="history-pages" indicator-dots :current="page" :autoplay="autoPage" @change="page = $event.detail.current">
      <BrowserSlide v-for="item in media" :key="item.id">
        <div v-if="activeVideo?.id === item.id" class="avatar-video" @click="openMenu">
          <video :src="item.src" :muted="muted" autoplay loop playsinline
            @loadstart="waiting = true" @waiting="waiting = true" @stalled="waiting = true"
            @canplay="waiting = false" @playing="waiting = false" @error="waiting = false" />
          <button type="button" class="mute" :aria-label="bt(muted ? '开启声音' : '关闭声音')"
            :aria-pressed="!muted" @click.stop="muted = !muted">{{ muted ? '🔇' : '🔊' }}</button>
          <div v-if="waiting" class="video-loading" role="status" :aria-label="bt('正在加载')"><span /></div>
        </div>
        <img v-else :src="item.video ? avatarOne : item.src" alt="" @click="openMenu" />
      </BrowserSlide>
    </BrowserCarousel>
    <button v-if="expanded && media[page]?.id !== current.id" type="button" class="danger" @click="removeCurrentPage">{{ bt('删除头像') }}</button>
    <input ref="fileInput" type="file" hidden @change="addFile" />
    <JobsMediaSourceSheet :open="menuOpen" :gallery="bt('相册')" :camera="bt('照相')" :cancel="bt('取消')"
      @dismiss="menuOpen = false" @choose="choose" />
  </section>
</template>

<style src="../../lab.css"></style>
<style scoped>
.avatar-carousel { touch-action: none; }
.avatar-carousel .avatar-trigger { display: block; width: 88px; height: 88px; padding: 0; margin-inline: auto; border: 0; border-radius: 50%; overflow: hidden; background: var(--surface); }
.large-avatar { display: block; width: 100%; height: 100%; object-fit: cover; }
.avatar-carousel .history-pages { width: 100%; height: 245px; overflow: hidden; border: 1px solid var(--border, #dadde4); border-radius: 8px; background: var(--surface, #f1f2f7); }
.history-pages :deep(> div:first-child) { height: 209px; }
.avatar-video, .history-pages img, .history-pages video { display: block; width: 100%; height: 100%; object-fit: cover; }
.avatar-video { position: relative; background: #151515; }
.avatar-video .mute { position: absolute; top: 10px; right: 10px; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: #181818; color: #fff; }
.video-loading { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; }
.video-loading span { width: 24px; height: 24px; border: 3px solid #fff6; border-top-color: #fff; border-radius: 50%; animation: video-spin 800ms linear infinite; }
@keyframes video-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .video-loading span { animation: none; } }
</style>
