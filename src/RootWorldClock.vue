<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { locale, tr } from '@jobs-vue/shell';

const formatKey = 'jobs.vue.worldClock.uses12HourFormat';
const preferredZones = [
  'Europe/Paris', 'America/New_York', 'Europe/London', 'Asia/Shanghai',
  'Asia/Tokyo', 'Australia/Sydney', 'Pacific/Auckland', 'America/Los_Angeles',
  'America/Chicago', 'America/Denver', 'Asia/Dubai', 'Asia/Kolkata',
  'Asia/Kathmandu', 'Asia/Karachi', 'Asia/Dhaka', 'Asia/Yangon', 'Asia/Bangkok',
  'Asia/Tehran', 'Asia/Kabul', 'Australia/Eucla', 'Australia/Darwin',
  'Australia/Lord_Howe', 'Pacific/Chatham', 'Pacific/Honolulu', 'Pacific/Marquesas',
  'Pacific/Gambier', 'America/Anchorage', 'America/Halifax', 'America/St_Johns',
  'America/Sao_Paulo', 'Atlantic/South_Georgia', 'Atlantic/Azores', 'Atlantic/Cape_Verde',
  'Africa/Cairo', 'Europe/Moscow', 'Pacific/Noumea', 'Pacific/Norfolk',
  'Pacific/Tongatapu', 'Pacific/Kiritimati', 'Pacific/Pago_Pago',
];
const supported = Intl.supportedValuesOf?.('timeZone') ?? [];
const candidates = [...new Set([...preferredZones, ...supported.sort(), 'Etc/GMT+12'])];
const offsetFormatters = new Map();
const now = ref(new Date());
const minute = ref(Math.floor(now.value.valueOf() / 60_000));
const localZone = ref(Intl.DateTimeFormat().resolvedOptions().timeZone);
const twelveHour = ref(readFormat());
const formatLabel = computed(() => tr(twelveHour.value ? '12小时制' : '24小时制'));
const dateFormatters = new Map();
const timeFormatters = new Map();
let timer;

function readFormat() {
  try { return localStorage.getItem(formatKey) === 'true'; }
  catch { return false; }
}

function setFormat(event) {
  twelveHour.value = event.target.checked;
  try { localStorage.setItem(formatKey, String(twelveHour.value)); }
  catch { /* Session preference still applies. */ }
}

function offsetMinutes(zone, date) {
  let formatter = offsetFormatters.get(zone);
  if (!formatter) {
    try {
      formatter = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' });
    } catch {
      return undefined;
    }
    offsetFormatters.set(zone, formatter);
  }
  const name = formatter.formatToParts(date).find(({ type }) => type === 'timeZoneName')?.value;
  const match = name?.match(/^GMT([+-])(\d{2}):(\d{2})$/);
  if (name === 'GMT') return 0;
  if (match) return (match[1] === '-' ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3]));
  return undefined;
}

const zones = computed(() => {
  const representative = new Map();
  const date = new Date(minute.value * 60_000);
  for (const zone of candidates) {
    const offset = offsetMinutes(zone, date);
    if (offset !== undefined && !representative.has(offset)) representative.set(offset, zone);
  }
  return [...representative].sort(([left], [right]) => left - right);
});
const localOffset = computed(() => offsetMinutes(localZone.value, new Date(minute.value * 60_000)) ?? 0);

function formatOffset(value) {
  const absolute = Math.abs(value);
  const hours = String(Math.floor(absolute / 60)).padStart(2, '0');
  const minutes = String(absolute % 60).padStart(2, '0');
  return `UTC${value < 0 ? '−' : '+'}${hours}:${minutes}`;
}

function cityName(zone) {
  if (zone === 'Etc/GMT+12') return tr('贝克岛（无人常住）');
  return zone.split('/').at(-1).replaceAll('_', ' ');
}

function formatDate(zone) {
  const key = `${locale.value}:${zone}`;
  let formatter = dateFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale.value, { timeZone: zone, dateStyle: 'full' });
    dateFormatters.set(key, formatter);
  }
  return formatter.format(now.value);
}

function formatTime(zone, offset) {
  const key = `${locale.value}:${zone}:${twelveHour.value}`;
  let formatter = timeFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale.value, {
      timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit',
      hourCycle: twelveHour.value ? 'h12' : 'h23',
    });
    timeFormatters.set(key, formatter);
  }
  if (!twelveHour.value) return formatter.format(now.value);
  const time = formatter.formatToParts(now.value).filter(({ type }) => type !== 'dayPeriod').map(({ value }) => value).join('').trim();
  const utcMinutes = now.value.getUTCHours() * 60 + now.value.getUTCMinutes();
  const localMinutes = (utcMinutes + offset + 1440) % 1440;
  return `${time} ${localMinutes < 720 ? 'AM' : 'PM'}`;
}

function tick() {
  now.value = new Date();
  minute.value = Math.floor(now.value.valueOf() / 60_000);
}

function updateVisibility() {
  clearInterval(timer);
  if (document.hidden) return;
  localZone.value = Intl.DateTimeFormat().resolvedOptions().timeZone;
  tick();
  timer = window.setInterval(tick, 1000);
}

onMounted(() => {
  updateVisibility();
  document.addEventListener('visibilitychange', updateVisibility);
  window.addEventListener('focus', updateVisibility);
});
onBeforeUnmount(() => {
  clearInterval(timer);
  document.removeEventListener('visibilitychange', updateVisibility);
  window.removeEventListener('focus', updateVisibility);
});
</script>

<template>
  <section class="world-clock" :aria-label="tr('世界时钟')">
    <label class="world-clock-format">
      <span>{{ formatLabel }}</span>
      <input type="checkbox" role="switch" :checked="twelveHour" @change="setFormat" />
    </label>
    <section class="world-clock-local">
      <h2>{{ tr('当前时区') }}</h2>
      <p>{{ cityName(localZone) }} · {{ formatOffset(localOffset) }}<br />{{ localZone }}</p>
      <time class="world-clock-time">{{ formatTime(localZone, localOffset) }}</time>
      <p>{{ formatDate(localZone) }}</p>
    </section>
    <h2 class="world-clock-heading">{{ tr('世界时区') }}</h2>
    <ul v-if="zones.length" class="world-clock-zones">
      <li v-for="[offset, zone] in zones" :key="zone" class="world-clock-zone">
        <strong>{{ cityName(zone) }} · {{ formatOffset(offset) }}</strong>
        <span>{{ zone }}</span>
        <span>{{ formatDate(zone) }}</span>
        <time>{{ formatTime(zone, offset) }}</time>
      </li>
    </ul>
    <button v-else type="button" class="world-clock-empty" @click="updateVisibility">{{ tr('暂无时区') }} · {{ tr('点击重新加载') }}</button>
  </section>
</template>

<style scoped>
.world-clock { color: var(--text); }
.world-clock-format { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 50px; padding: 8px 12px; background: var(--raised); }
.world-clock-format input {
  appearance: none;
  position: relative;
  width: 50px;
  height: 30px;
  padding: 0;
  margin: 0;
  border: 1px solid var(--border);
  border-radius: 20px;
  background: var(--surface);
  cursor: pointer;
}
.world-clock-format input::after { content: ''; position: absolute; top: 2px; left: 2px; width: 24px; height: 24px; border-radius: 50%; background: white; box-shadow: 0 1px 4px #0004; }
.world-clock-format input:checked { background: #248340; }
.world-clock-format input:checked::after { left: 22px; }
.world-clock-local { margin: 12px 16px; padding: 16px 20px; border-radius: 16px; background: #89f9da; color: #004d40; }
.world-clock-local h2 { margin: 0 0 7px; font-size: 20px; }
.world-clock-local p { margin: 0; color: #156352; overflow-wrap: anywhere; }
.world-clock-time { display: block; margin-block: 7px; font-size: clamp(27px, 8vw, 35px); font-variant-numeric: tabular-nums; }
.world-clock-heading { margin: 0; padding: 8px 16px; color: var(--muted); font-size: 13px; font-weight: 500; }
.world-clock-zones { list-style: none; margin: 0; padding: 0; background: var(--raised); }
.world-clock-zone { display: grid; padding: 9px 16px; border-bottom: 1px solid var(--border); overflow-wrap: anywhere; }
.world-clock-zone :is(span, time) { color: var(--muted); }
.world-clock-zone time { font-variant-numeric: tabular-nums; }
.world-clock-empty { display: block; margin: 16px auto; }
:global([data-theme='dark']) .world-clock-local { background: #0e3d33; color: #d4fff1; }
:global([data-theme='dark']) .world-clock-local p { color: #aadbca; }
</style>
