<script setup>
import { reactive } from 'vue';
import { languages, listTextModes, prefs, setPreference, splashContents, themes, tr } from '@jobs-vue/shell';
import { browser } from '@jobs-vue/shell/browser';

const generalRows = [
  ['showSplash', '下次开屏：开', '下次开屏：关', '下次启动展示开屏', '下次启动不展示开屏'],
  ['returnToTop', '返回：回顶部并刷新', '返回：保持原样', '返回主列表：回顶部并刷新', '返回主列表：保持原样'],
  ['showClock', '悬浮时间：开', '悬浮时间：关', '悬浮时间按钮已显示', '悬浮时间按钮已隐藏'],
  ['theme'],
  ['drawerContentMode', '侧滑菜单：内容跟随', '侧滑菜单：内容固定', '侧滑内容已设为跟随', '侧滑内容已设为固定'],
  ['usesTabBarEntry', '启动入口：TabBar', '启动入口：Demo 列表', '返回后从 TabBar 进入', '返回后直接进入 Demo 列表'],
  ['showDeinitTips', '离页调试提示：开', '离页调试提示：关', '离页调试提示已开启', '离页调试提示已关闭'],
].filter(([key]) => import.meta.env.DEV || key !== 'showDeinitTips');
const sections = [
  ['splashContent', '开屏内容：%@', splashContents.map(([id, label]) => [id, '', label]), '下次开屏内容已设为：%@'],
  ['language', '应用语言：%@', languages],
  ['listTextMode', '列表主/副标题：%@', listTextModes.map(([id, label]) => [id, '', label]), '列表主/副标题已设为：%@'],
];
const themeTitles = { system: '主题切换：跟随系统', light: '主题切换：白天', dark: '主题切换：黑夜' };
const expanded = reactive(new Set());

function generalTitle([key, on, off]) {
  if (key === 'theme') return tr(themeTitles[prefs.theme]);
  const enabled = key === 'drawerContentMode' ? prefs[key] === 'following' : prefs[key];
  return tr(enabled ? on : off);
}

function changeGeneral([key, , , on, off]) {
  if (key === 'theme') {
    const index = themes.findIndex(([id]) => id === prefs.theme);
    setPreference(key, themes[(index + 1) % themes.length][0]);
    return;
  }
  const enabled = key === 'drawerContentMode' ? prefs[key] !== 'following' : !prefs[key];
  setPreference(key, key === 'drawerContentMode' ? (enabled ? 'following' : 'fixed') : enabled);
  browser.showToast({ title: tr(enabled ? on : off) });
}

function sectionTitle([key, label, options]) {
  const current = options.find(([id]) => id === prefs[key]);
  return tr(label).replace('%@', () => tr(current[2]));
}

function toggleSection(key) {
  if (expanded.has(key)) expanded.delete(key);
  else expanded.add(key);
}

function changeOption(key, value, label, confirmation) {
  setPreference(key, value);
  if (confirmation) browser.showToast({ title: tr(confirmation).replace('%@', () => tr(label)) });
}
</script>

<template>
  <div class="demo-settings">
    <div class="settings-group">
      <button v-for="row in generalRows" :key="row[0]" class="settings-cell" type="button" @click="changeGeneral(row)">
        <span>{{ generalTitle(row) }}</span>
        <span v-if="row[0] !== 'theme'" class="settings-chevron" aria-hidden="true" />
      </button>
      <label class="settings-cell">
        <span>{{ tr('返回首页时收缩分组') }}</span>
        <input class="settings-switch" type="checkbox" role="switch" :checked="prefs.collapseOnReturn"
          @change="setPreference('collapseOnReturn', $event.target.checked)" />
      </label>
    </div>

    <div v-for="section in sections" :key="section[0]" class="settings-group">
      <button class="settings-cell" type="button" :aria-expanded="expanded.has(section[0])" :aria-controls="'setting-' + section[0]"
        @click="toggleSection(section[0])">
        <span>{{ sectionTitle(section) }}</span>
        <span class="settings-accessory">{{ tr(expanded.has(section[0]) ? '收起' : '展开') }}</span>
      </button>
      <div v-show="expanded.has(section[0])" :id="'setting-' + section[0]" class="settings-options">
        <button v-for="[id, icon, label] in section[2]" :key="id" class="settings-cell" type="button"
          :aria-pressed="prefs[section[0]] === id" @click="changeOption(section[0], id, label, section[3])">
          <span><span v-if="icon" class="settings-option-icon" aria-hidden="true">{{ icon }}</span>{{ tr(label) }}</span>
          <span v-if="prefs[section[0]] === id" class="settings-accessory" aria-hidden="true">✓</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.demo-settings {
  display: grid;
  gap: 19px;
  width: min(100%, 720px);
  margin-inline: auto;
}
.settings-group {
  background: var(--raised);
  border-radius: 28px;
  overflow: hidden;
}
.settings-cell {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 56px;
  padding: 10px 22px;
  border: 0;
  background: transparent;
  color: var(--text);
  text-align: start;
  font-size: 1.0625rem;
  cursor: pointer;
}
.settings-cell:focus-visible {
  outline-offset: -4px;
}
.settings-cell:hover {
  background: var(--surface);
}
.settings-cell + .settings-cell::before,
.settings-options .settings-cell::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 17px;
  border-top: 1px solid color-mix(in srgb, var(--border), transparent 55%);
}
.settings-options .settings-cell {
  padding-inline-start: 30px;
}
.settings-chevron {
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  margin-inline-end: 2px;
  transform: rotate(45deg);
  border-top: 2px solid var(--muted);
  border-right: 2px solid var(--muted);
  opacity: .55;
}
.settings-accessory {
  flex: 0 0 auto;
  color: var(--accent);
  font-size: .875rem;
}
.settings-option-icon {
  margin-inline-end: 8px;
}
.settings-switch {
  position: relative;
  flex: 0 0 auto;
  appearance: none;
  width: 66px;
  height: 30px;
  margin: 0;
  border: 2px solid transparent;
  border-radius: 999px;
  background: var(--muted);
  cursor: pointer;
}
.settings-switch:checked {
  background: #27be51;
}
.settings-switch::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 39px;
  height: 100%;
  border-radius: inherit;
  background: #fff;
  transition: transform 160ms ease;
}
.settings-switch:checked::before {
  transform: translateX(23px);
}
</style>
