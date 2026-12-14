<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { locale, tr } from '@jobs-vue/shell';
import { browser } from '@jobs-vue/shell/browser';
import fuseSound from './assets/home-fuse.wav';

const props = defineProps({
  showsClock: { type: Boolean, default: true },
  hidden: Boolean,
});
const emit = defineEmits(['navigate', 'hide-clock']);
const dragDistance = 12;
const now = ref(new Date());
const seconds = ref(0);
const spinning = ref(true);
const charging = ref(false);
const scrollToBottom = ref(true);
const clockPosition = ref(null);
const clockDragging = ref(false);
const clock = ref();
const clockText = computed(() => new Intl.DateTimeFormat(locale.value, {
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
}).format(now.value));

let ticker;
let pressTimer;
let pointer;
let ignoreClick = '';
let audio;

function destination(target) {
  const limit = document.scrollingElement;
  const offset = Math.max(0, limit.scrollHeight - limit.clientHeight);
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  window.scrollTo({ top: target ? offset : 0, behavior });
}

function activate(action, event) {
  if (ignoreClick === action && event?.detail !== 0) {
    ignoreClick = '';
    return;
  }
  if (action === 'clock') {
    emit('navigate', 'world-clock');
  } else if (action === 'spin') {
    spinning.value = !spinning.value;
    browser.showToast({ title: tr(spinning.value ? '继续旋转 & 计时' : '已暂停旋转 & 计时') });
  } else {
    if (!audio) {
      audio = browser.createInnerAudioContext();
      audio.src = fuseSound;
    }
    audio.stop();
    audio.play();
    destination(scrollToBottom.value);
    scrollToBottom.value = !scrollToBottom.value;
  }
}

function boundClock(x, y) {
  const box = clock.value?.getBoundingClientRect();
  if (!box) return { x, y };
  const shell = clock.value.closest('.web-lab')?.querySelector('.lab-page')?.getBoundingClientRect();
  const left = Math.max(0, shell?.left ?? 0);
  const right = Math.min(window.innerWidth, shell?.right ?? window.innerWidth);
  return {
    x: Math.max(left + 8, Math.min(x, right - box.width - 8)),
    y: Math.max(8, Math.min(y, window.innerHeight - box.height - 8)),
  };
}

function startPress(event, action) {
  if (!event.isPrimary || event.button !== 0 || pointer) return;
  ignoreClick = '';
  const box = event.currentTarget.getBoundingClientRect();
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, left: box.left, top: box.top, action };
  event.currentTarget.setPointerCapture(event.pointerId);
  pressTimer = window.setTimeout(() => {
    ignoreClick = action;
    if (action === 'clock') clockDragging.value = true;
    else if (action === 'fuse') charging.value = true;
    else browser.showToast({ title: tr('长按了悬浮按钮') });
  }, action === 'clock' ? 450 : 800);
}

function movePress(event) {
  if (event.pointerId !== pointer?.id) return;
  const dx = event.clientX - pointer.x;
  const dy = event.clientY - pointer.y;
  pointer.moved ||= Math.hypot(dx, dy) > dragDistance;
  if (!pointer.moved) return;
  if (clockDragging.value) clockPosition.value = boundClock(pointer.left + dx, pointer.top + dy);
  else if (!charging.value) {
    clearTimeout(pressTimer);
    if (pointer.action === 'clock') ignoreClick = 'clock';
  }
}

function endPress(event) {
  if (!pointer || (event && event.pointerId !== pointer.id)) return;
  clearTimeout(pressTimer);
  const releasedHere = event?.type === 'pointerup' && !pointer.moved
    && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) <= dragDistance;
  if (clockDragging.value && releasedHere) {
    emit('hide-clock');
  } else if (clockDragging.value && pointer.moved && clockPosition.value) {
    const box = clock.value?.getBoundingClientRect();
    if (box) {
      const atLeft = box.left + box.width / 2 < window.innerWidth / 2;
      clockPosition.value = boundClock(atLeft ? 8 : window.innerWidth, box.top);
    }
  }
  if (pointer.action === 'clock' && !releasedHere) ignoreClick = 'clock';
  pointer = undefined;
  clockDragging.value = false;
  charging.value = false;
}

function cancelPress() {
  endPress();
}

function resetBounds() {
  if (clockPosition.value) clockPosition.value = boundClock(clockPosition.value.x, clockPosition.value.y);
}

function updateTicker() {
  clearInterval(ticker);
  if (document.hidden) endPress();
  if (props.hidden || document.hidden) return;
  now.value = new Date();
  ticker = window.setInterval(() => {
    if (props.showsClock) now.value = new Date();
    if (spinning.value) seconds.value++;
  }, 1000);
}

watch(() => props.hidden, () => {
  endPress();
  updateTicker();
});
watch(() => props.showsClock, (shown) => {
  if (shown) now.value = new Date();
  else if (pointer?.action === 'clock') endPress();
});

onMounted(() => {
  updateTicker();
  document.addEventListener('visibilitychange', updateTicker);
  window.addEventListener('blur', cancelPress);
  window.addEventListener('resize', resetBounds);
});

onBeforeUnmount(() => {
  endPress();
  clearInterval(ticker);
  document.removeEventListener('visibilitychange', updateTicker);
  window.removeEventListener('blur', cancelPress);
  window.removeEventListener('resize', resetBounds);
  audio?.destroy();
});
</script>

<template>
  <div v-show="!hidden" class="demo-floating-controls">
    <button v-if="showsClock" ref="clock" type="button" class="demo-floating-clock"
      :class="{ 'demo-clock-drag': clockDragging }" :aria-label="`${tr('当前时间')} ${clockText} · ${tr('世界时钟')}`"
      :style="clockPosition && { left: `${clockPosition.x}px`, top: `${clockPosition.y}px` }"
      @pointerdown="startPress($event, 'clock')" @pointermove="movePress" @pointerup="endPress" @pointercancel="endPress"
      @lostpointercapture="endPress" @contextmenu.prevent @click="activate('clock', $event)">
      <span>{{ tr('当前时间') }}</span>
      <time>{{ clockText }}</time>
    </button>
    <button type="button" class="demo-floating-round demo-floating-fuse" :class="{ 'demo-fuse-charging': charging }"
      :aria-label="tr(scrollToBottom ? '跳到底部' : '返回顶部')" @pointerdown="startPress($event, 'fuse')"
      @pointermove="movePress" @pointerup="endPress" @pointercancel="endPress" @contextmenu.prevent @click="activate('fuse')">
      {{ tr('按') }}
    </button>
    <button type="button" class="demo-floating-round demo-floating-spin"
      :aria-label="tr(spinning ? '暂停旋转和计时' : '继续旋转和计时')" :aria-pressed="!spinning"
      @pointerdown="startPress($event, 'spin')" @pointermove="movePress" @pointerup="endPress" @pointercancel="endPress"
      @contextmenu.prevent @click="activate('spin')">
      <span :class="{ 'demo-spin-paused': !spinning || hidden }">{{ seconds }}</span>
    </button>
  </div>
</template>

<style scoped>
.demo-floating-controls .demo-floating-clock, .demo-floating-controls .demo-floating-round {
  position: fixed;
  z-index: 12;
  display: grid;
  place-content: center;
  border: 0;
  touch-action: none;
  user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  padding: 0;
}
.demo-floating-clock {
  inset-block-start: calc(var(--demo-header-bottom, 60px) + 8px);
  inset-inline-start: max(15px, calc((100% - var(--demo-shell-width, 100%)) / 2 + 15px));
  min-width: 114px;
  min-height: 64px;
  border-radius: 10px;
  background: #1565c0;
  color: white;
  font-size: 18px;
  line-height: 1.16;
  text-align: center;
  transition: top 170ms ease-out, left 170ms ease-out;
}
.demo-floating-clock span { padding-inline: 12px; }
.demo-floating-clock time { font-weight: 700; font-variant-numeric: tabular-nums; }
.demo-floating-clock.demo-clock-drag { transition: none; }
.demo-floating-round {
  inset-block-end: max(48px, calc(env(safe-area-inset-bottom) + 28px));
  width: 50px;
  height: 50px;
  border-radius: 25px;
  font-size: 16px;
  line-height: 1;
}
.demo-floating-fuse {
  inset-inline-start: max(15px, calc((100% - var(--demo-shell-width, 100%)) / 2 + 15px));
  background: #c325d8;
  color: white;
}
.demo-floating-fuse::after { content: ''; position: absolute; inset: 2px; border-radius: inherit; pointer-events: none; }
.demo-fuse-charging { scale: 1.16; }
.demo-fuse-charging::after { border: 3px solid #fff; animation: demo-fuse-charge 1200ms ease-out both; }
.demo-floating-spin {
  inset-inline-end: max(10px, calc((100% - var(--demo-shell-width, 100%)) / 2 + 10px));
  background: #ff8c23;
  color: #222;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.demo-floating-spin span { animation: demo-float-spin 2s linear infinite; }
.demo-floating-spin .demo-spin-paused { animation-play-state: paused; }
@keyframes demo-float-spin { to { transform: rotate(1turn); } }
@keyframes demo-fuse-charge { from { transform: scale(.72); opacity: .3; } to { transform: scale(1); opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .demo-floating-clock { transition: none; }
  .demo-floating-spin span, .demo-fuse-charging::after { animation: none; }
}
</style>
