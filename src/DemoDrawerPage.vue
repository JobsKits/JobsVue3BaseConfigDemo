<script>
const diagnosticsKey = 'jobs.vue.browserDiagnostics.v1';
const deletedKey = 'jobs.vue.deletedCrashSamples.v1';
const sampleLogs = [
  { id: 'sample.1', title: 'RangeError', time: '09:00:00', body: 'RangeError\nExample: Array(-1)\nAn array cannot have a negative length.' },
  { id: 'sample.2', title: 'TypeError', time: '09:01:00', body: 'TypeError\nExample: null.toString()\nA method cannot be read from null.' },
  { id: 'sample.3', title: 'ReferenceError', time: '09:02:00', body: 'ReferenceError\nExample: unknownValue + 1\nThe name is not defined in this scope.' },
];
const diagnosticTypes = new Set(['Error', 'SyntaxError', 'TypeError', 'RangeError', 'ReferenceError', 'URIError', 'EvalError', 'AggregateError']);
let diagnostics = readArray(diagnosticsKey).filter((item) => item && diagnosticTypes.has(item.title) && typeof item.body === 'string');

function readArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function storeArray(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* The in-memory list remains available when storage is blocked. */ }
}

function recordDiagnostic(error, event) {
  const title = diagnosticTypes.has(error?.name) ? error.name : 'Error';
  const now = new Date();
  const time = now.toISOString();
  const coordinates = Number.isInteger(event?.lineno) ? `\nline: ${event.lineno}:${event.colno ?? 0}` : '';
  const body = `${title}\ntime: ${time}${coordinates}`;
  const id = `${time}/${Math.random().toString(36).slice(2)}`;
  diagnostics = [{ id, title, time, body }, ...diagnostics].slice(0, 30);
  storeArray(diagnosticsKey, diagnostics);
}

function recordError(event) { recordDiagnostic(event.error, event); }
function recordRejection(event) { recordDiagnostic(event.reason); }
if (typeof window !== 'undefined') {
  window.addEventListener('error', recordError);
  window.addEventListener('unhandledrejection', recordRejection);
  import.meta.hot?.dispose(() => {
    window.removeEventListener('error', recordError);
    window.removeEventListener('unhandledrejection', recordRejection);
  });
}
</script>

<script setup>
import { computed, ref, watch } from 'vue';
import { locale, tr } from '@jobs-vue/shell';
import { browser } from '@jobs-vue/shell/browser';

const props = defineProps({ route: { type: String, required: true } });
const expanded = ref([true, true]);
const deleted = ref(readArray(deletedKey));
const actual = ref([...diagnostics]);
const revealed = ref();
const record = ref();
let touchStart;
let swipeConsumed = false;

function localLabel(chinese, english) {
  const text = tr(chinese);
  return text === chinese && !locale.value.startsWith('zh') ? english : text;
}

const fields = computed(() => [
  {
    title: tr('本地示例账号'),
    rows: [['userName', 'Demo User'], ['uid', 'demo-user']],
  },
  {
    title: localLabel('本机可见信息', 'Local device information'),
    rows: [
      [localLabel('浏览器语言', 'Browser language'), navigator.languages.join(', ')],
      [localLabel('时区', 'Time zone'), Intl.DateTimeFormat().resolvedOptions().timeZone],
      [localLabel('屏幕尺寸', 'Screen size'), `${screen.width} × ${screen.height}`],
      [localLabel('触控点数', 'Touch points'), String(navigator.maxTouchPoints)],
    ],
  },
]);
const samples = computed(() => sampleLogs.filter(({ id }) => !deleted.value.includes(id)));
const sections = computed(() => [[localLabel('测试数据', 'Sample data'), samples.value], [tr('网页运行错误'), actual.value]]);
const refresh = () => { actual.value = [...diagnostics]; revealed.value = undefined; };

function copy(text, successTitle) {
  browser.setClipboardData({ data: text, success: () => browser.showToast({ title: successTitle }),
    fail: () => browser.showToast({ title: localLabel('复制失败', 'Copy failed') }) });
}

function removeRecords(ids) {
  const removed = new Set(ids);
  deleted.value = [...new Set([...deleted.value, ...ids.filter((id) => id.startsWith('sample.'))])];
  diagnostics = diagnostics.filter(({ id }) => !removed.has(id));
  storeArray(deletedKey, deleted.value);
  storeArray(diagnosticsKey, diagnostics);
  refresh();
}

function requestClear() {
  browser.showModal({
    title: tr('清空浏览器诊断记录？'), confirmText: tr('清空'), confirmFirst: true,
    success: ({ confirm }) => {
      if (!confirm) return;
      removeRecords([...sampleLogs, ...diagnostics].map(({ id }) => id));
      browser.showToast({ title: localLabel('日志已清空', 'Logs cleared') });
    },
  });
}

function requestDelete(id) {
  browser.showModal({
    title: `${tr('删除')}？`, confirmText: tr('删除'), confirmFirst: true,
    success: ({ confirm }) => { if (confirm) removeRecords([id]); },
  });
}

function startSwipe(event, item) {
  touchStart = { id: item.id, x: event.touches[0].clientX, y: event.touches[0].clientY };
  swipeConsumed = false;
}

function endSwipe(event) {
  if (!touchStart) return;
  const touch = event.changedTouches[0];
  const dx = touchStart.x - touch.clientX;
  const dy = Math.abs(touchStart.y - touch.clientY);
  if (Math.abs(dx) > Math.max(36, dy)) {
    revealed.value = dx > 0 ? touchStart.id : undefined;
    swipeConsumed = true;
  }
  touchStart = undefined;
}

function openRecord(item) {
  if (swipeConsumed) {
    swipeConsumed = false;
    return;
  }
  if (revealed.value) revealed.value = undefined;
  else record.value = item;
}

watch(() => props.route, () => {
  record.value = undefined;
  refresh();
});
</script>

<template>
  <section v-if="route === 'user-info'" class="drawer-page-profile">
    <details v-for="(section, index) in fields" :key="index" :open="expanded[index]" @toggle="expanded[index] = $event.target.open" class="drawer-page-card">
      <summary>{{ section.title }}<small>{{ section.rows.length }} {{ localLabel('项', 'items') }}</small></summary>
      <button v-for="[name, value] of section.rows" :key="name" type="button" class="drawer-page-row"
        @click="copy(value, localLabel('复制成功', 'Copied'))">
        <strong>{{ name }}</strong>
        <span>{{ value }}</span>
      </button>
    </details>
    <p class="drawer-page-note">{{ localLabel('点击任意信息可复制当前显示内容。', 'Tap a row to copy its value.') }}</p>
  </section>
  <section v-else class="drawer-page-logs">
    <template v-if="record">
      <div class="drawer-page-log-actions">
        <button type="button" @click="record = undefined">‹ {{ tr('返回') }}</button>
        <button type="button" @click="copy(record.body, localLabel('复制日志成功✅', 'Log copied'))">{{ tr('复制') }}</button>
      </div>
      <pre>{{ record.body }}</pre>
    </template>
    <template v-else>
      <p class="drawer-page-note">{{ tr('这里显示此网页记录的脚本错误和未处理的 Promise 拒绝。') }}</p>
      <div class="drawer-page-log-actions">
        <button type="button" @click="requestClear">{{ tr('清空') }}</button>
        <button type="button" @click="refresh">{{ tr('刷新') }}</button>
      </div>
      <section v-for="[title, items] of sections" :key="title" class="drawer-page-log-group">
        <h2>{{ title }}</h2>
        <ul v-if="items.length">
          <li v-for="item of items" :key="item.id" :class="{ 'drawer-page-log-open': revealed === item.id }">
            <button type="button" class="drawer-page-row drawer-page-log-row" @click="openRecord(item)"
              @touchstart.passive="startSwipe($event, item)" @touchend.passive="endSwipe" @touchcancel="touchStart = undefined"
              @contextmenu.prevent="revealed = item.id" @keydown.delete.prevent="requestDelete(item.id)">
              <strong>{{ item.title }}</strong>
              <small>{{ item.time }}</small>
            </button>
            <button type="button" class="drawer-page-log-delete" :tabindex="revealed === item.id ? 0 : -1"
              @click="requestDelete(item.id)">{{ tr('删除') }}</button>
          </li>
        </ul>
        <p v-else class="drawer-page-note">{{ tr('暂无数据') }}</p>
      </section>
    </template>
  </section>
</template>

<style scoped>
.drawer-page-profile { padding: 12px 16px; }
.drawer-page-card { margin-bottom: 14px; overflow: clip; border-radius: 12px; background: var(--raised); }
.drawer-page-card summary { display: flex; justify-content: space-between; gap: 12px; padding: 15px 12px; min-height: 56px; background: var(--surface); cursor: pointer; font-weight: 650; }
.drawer-page-card summary::marker { content: ''; }
.drawer-page-card summary small { color: var(--muted); font-weight: 400; }
.drawer-page-row { display: grid; width: 100%; gap: 3px; min-height: 54px; border: 0; text-align: start; padding: 10px 12px; background: var(--raised); overflow-wrap: anywhere; color: var(--text); }
.drawer-page-row span, .drawer-page-row small { color: var(--muted); }
.drawer-page-row + .drawer-page-row { border-top: 1px solid var(--border); }
.drawer-page-note { color: var(--muted); padding: 0 12px; }
.drawer-page-log-actions { display: flex; justify-content: end; padding: 8px 14px; gap: 8px; }
.drawer-page-log-actions button { border: 0; background: var(--surface); color: var(--accent); border-radius: 8px; padding: 8px 12px; }
.drawer-page-log-group h2 { margin: 8px 0 0; padding: 8px 14px; font-size: 13px; color: var(--muted); }
.drawer-page-log-group ul { margin: 0; padding: 0; list-style: none; }
.drawer-page-log-group li { position: relative; overflow: hidden; border-bottom: 1px solid var(--border); }
.drawer-page-log-row { position: relative; z-index: 1; padding-inline: 14px; touch-action: pan-y; transition: transform 160ms ease; }
.drawer-page-log-open .drawer-page-log-row { transform: translateX(-78px); }
.drawer-page-log-delete { position: absolute; inset: 0 0 0 auto; width: 78px; background: var(--danger); color: var(--raised); border: 0; }
.drawer-page-logs pre { padding: 0 14px; white-space: pre-wrap; overflow-wrap: anywhere; }
@media (prefers-reduced-motion: reduce) { .drawer-page-log-row { transition: none; } }
</style>
