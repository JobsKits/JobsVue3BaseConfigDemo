<script setup>
import { computed, onBeforeUnmount, ref } from 'vue';
import { locale } from '@jobs-vue/shell';

const contacts = [
  'Alice Lin', 'Amelia Zheng', 'Benjamin Wu', 'Beatrice Lou', 'Caroline Zhao', 'Christopher Lau',
  'Daisy Young', 'Dylan Xu', 'Eleanor Han', 'Ethan Sun', 'Faye Wang', 'Felix Chen',
  'Grace Fang', 'George Ho', 'Hannah Lee', 'Henry Du', 'Iris Yu', 'Isaac Zhou',
  'Julia Song', 'Jonah Wei', 'Katherine Yuan', 'Kevin Cao', 'Lena Hu', 'Lucas Bai',
  'Mia Gu', 'Miles Li', 'Nina Luo', 'Noah Qiu', 'Olivia Ma', 'Owen Pan',
  'Penny Wu', 'Peter Huang', 'Quinn Tian', 'Quentin Jin', 'Rita Mu', 'Ryan Mo',
  'Sarah Gao', 'Samuel Wen', 'Tina Shi', 'Theo Yun', 'Uma Tong', 'Uriah Zhu',
  'Vera Fang', 'Victor Cai', 'Wendy Pan', 'William Lu', 'Xavier Chen', 'Xenia Xu',
  'Yara Zou', 'Yvonne Du', 'Zoe Liu', 'Zion Lam', '王小明', '陈小雨', '李梅', '张悦',
  '123 Studio', '👩🏽‍💻 Studio',
];
const keys = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'];
const pinyinInitials = { 王: 'W', 陈: 'C', 李: 'L', 张: 'Z' };
const avatarColors = ['#a33549', '#a45225', '#8b6416', '#397348', '#216f6d',
  '#236b9b', '#4859a4', '#6a4b94', '#8d4779', '#546580'];
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const encoder = new TextEncoder();
const groups = computed(() => {
  const byKey = Object.fromEntries(keys.map((key) => [key, []]));
  const collator = new Intl.Collator(locale.value, { numeric: true, sensitivity: 'base' });
  for (const name of [...contacts].sort(collator.compare)) {
    const initial = name[0].normalize('NFD').replace(/\p{Mark}/gu, '').toUpperCase();
    const key = pinyinInitials[initial] ?? (/^[A-Z]$/.test(initial) ? initial : '#');
    byKey[key].push(name);
  }
  return byKey;
});

const list = ref(null);
const index = ref(null);
const chosen = ref('');
const indicator = ref('');
const toast = ref('');
let pressedPointer = null;
let programmaticTop = -1;
let toastTimer;

function avatarText(name) {
  return graphemes.segment(name)[Symbol.iterator]().next().value.segment.toUpperCase();
}

function avatarColor(name) {
  let hash = 2166136261;
  for (const byte of encoder.encode(name.normalize('NFKC').toLowerCase())) {
    hash = Math.imul(hash ^ byte, 16777619) >>> 0;
  }
  return avatarColors[hash % avatarColors.length];
}

function jumpTo(key) {
  const section = list.value?.querySelector(`[data-contact-section="${key}"]`);
  if (!section) return;
  chosen.value = key;
  list.value.scrollTop = section.offsetTop;
  programmaticTop = list.value.scrollTop;
}

function onListScroll() {
  if (list.value.scrollTop === programmaticTop) return;
  programmaticTop = -1;
  const top = list.value.scrollTop + 30;
  const visible = [...list.value.children].findLast((section) => section.offsetTop <= top);
  chosen.value = visible?.dataset.contactSection ?? '';
}

function updatePointer(event) {
  const bounds = index.value.getBoundingClientRect();
  const position = Math.floor((event.clientY - bounds.top) / bounds.height * keys.length);
  const key = keys[Math.max(0, Math.min(keys.length - 1, position))];
  if (indicator.value === key) return;
  indicator.value = key;
  jumpTo(key);
}

function startPointer(event) {
  if (pressedPointer !== null || event.button !== 0) return;
  pressedPointer = event.pointerId;
  index.value.setPointerCapture(event.pointerId);
  updatePointer(event);
}

function movePointer(event) {
  if (pressedPointer === event.pointerId) updatePointer(event);
}

function endPointer(event) {
  if (pressedPointer !== event.pointerId) return;
  pressedPointer = null;
  indicator.value = '';
}

function moveKeyboard(event, key) {
  const position = keys.indexOf(key);
  const next = { ArrowUp: position - 1, ArrowDown: position + 1, Home: 0, End: keys.length - 1 }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  const target = keys[Math.max(0, Math.min(keys.length - 1, next))];
  jumpTo(target);
  index.value.querySelector(`[data-contact-key="${target}"]`)?.focus();
}

function showContact(name) {
  clearTimeout(toastTimer);
  toast.value = name;
  toastTimer = setTimeout(() => { toast.value = ''; }, 2600);
}

onBeforeUnmount(() => clearTimeout(toastTimer));
</script>

<template>
  <div class="contact-demo">
    <div ref="list" class="contact-list" @scroll.passive="onListScroll">
      <section
        v-for="key in keys.filter((item) => groups[item].length)"
        :key="key"
        :data-contact-section="key"
      >
        <h2 class="contact-heading">{{ key }}</h2>
        <ul>
          <li v-for="name in groups[key]" :key="name">
            <button type="button" class="contact-row" @click="showContact(name)">
              <span class="contact-avatar" :style="{ background: avatarColor(name) }" aria-hidden="true">
                {{ avatarText(name) }}
              </span>
              <span>{{ name }}</span>
            </button>
          </li>
        </ul>
      </section>
    </div>

    <nav
      ref="index"
      class="contact-index"
      aria-label="A–Z, #"
      @pointerdown="startPointer"
      @pointermove="movePointer"
      @pointerup="endPointer"
      @pointercancel="endPointer"
      @lostpointercapture="endPointer"
    >
      <button
        v-for="key in keys"
        :key="key"
        type="button"
        :data-contact-key="key"
        :tabindex="(chosen || keys[0]) === key ? 0 : -1"
        :aria-current="chosen === key ? 'true' : undefined"
        @click="jumpTo(key)"
        @keydown="moveKeyboard($event, key)"
      >{{ key }}</button>
      <span
        v-if="indicator"
        class="contact-indicator"
        :style="{ top: (keys.indexOf(indicator) + 0.5) / keys.length * 100 + '%' }"
        aria-hidden="true"
      >{{ indicator }}</span>
    </nav>
    <div class="contact-toast" role="status"><span v-if="toast">{{ toast }}</span></div>
  </div>
</template>

<style scoped>
:global(.working-area:has(> .contact-demo)) { padding: 0; }
.contact-demo {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 28px;
  align-items: center;
  min-block-size: 19rem;
  block-size: calc(100dvh - var(--demo-header-bottom, 52px) - env(safe-area-inset-bottom));
  padding-inline-end: 6px;
  background: var(--bg);
}
.contact-list {
  position: relative;
  block-size: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;
}
.contact-heading {
  position: sticky;
  z-index: 1;
  inset-block-start: 0;
  margin: 0;
  padding: 24px 16px 6px;
  background: var(--bg);
  color: var(--muted);
  font-size: 0.96rem;
  font-weight: 600;
  line-height: 20px;
}
.contact-list ul { margin: 0; padding: 0; list-style: none; }
.contact-list li::after {
  display: block;
  margin-inline: 20px 9px;
  border-block-end: 1px solid var(--border);
  content: "";
}
.contact-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-block-size: 56px;
  padding: 8px 16px;
  border: none;
  background: transparent;
  color: var(--text);
  text-align: start;
  font-size: 1.06rem;
}
.contact-row:hover, .contact-row:active { background: var(--surface); }
.contact-row:focus-visible, .contact-index button:focus-visible { outline-offset: -2px; }
.contact-avatar {
  display: grid;
  place-items: center;
  flex: 0 0 38px;
  block-size: 38px;
  border-radius: 50%;
  color: white;
  font-weight: 600;
}
.contact-index {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-rows: repeat(27, minmax(0, 1fr));
  block-size: min(378px, 100%);
  touch-action: none;
  user-select: none;
}
.contact-index button {
  border: none;
  border-radius: 7px;
  padding: 0;
  background: transparent;
  color: var(--accent);
  font-size: min(11px, 2.35dvh);
  font-weight: 650;
  line-height: 1;
}
.contact-index button[aria-current] { background: var(--accent); color: var(--accent-text); }
.contact-indicator {
  position: absolute;
  inset-inline-end: calc(100% + 15px);
  display: grid;
  place-items: center;
  width: 62px;
  height: 62px;
  transform: translateY(-50%);
  border-radius: 16px;
  background: var(--accent);
  color: var(--accent-text);
  font-size: 2rem;
  line-height: 1;
  pointer-events: none;
}
.contact-indicator::after {
  position: absolute;
  inset-inline-start: calc(100% - 1px);
  border-block: 8px solid transparent;
  border-inline-start: 10px solid var(--accent);
  content: "";
}
.contact-toast {
  position: absolute;
  z-index: 3;
  inset-inline: 0;
  inset-block-end: 24px;
  display: grid;
  justify-content: center;
  pointer-events: none;
}
.contact-toast span { padding: 8px 16px; border-radius: 12px; background: var(--text); color: var(--bg); }
</style>
