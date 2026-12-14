<script setup>
import { computed, onUnmounted, ref } from 'vue';
import { locale } from '@jobs-vue/shell';
import codes from '../../callingCodes.json' with { type: 'json' };
import { captchaOptions, createCaptcha, identityChecksum, normalizeIdentity, } from '../../validation.js';
defineProps({ id: { type: String, required: true } });
const identity = ref('');
const identityResult = ref('');
const identityInvalid = ref(false);
function fillExample() {
    const body = '11010120000101001';
    identity.value = body + identityChecksum(body);
    identityResult.value = '';
}
function checkIdentity() {
    try {
        identityResult.value = `格式校验通过\n标准号码 ${normalizeIdentity(identity.value)}`;
        identityInvalid.value = false;
    }
    catch (error) {
        identityResult.value = error instanceof Error ? error.message : String(error);
        identityInvalid.value = true;
    }
}
const english = computed(() => !locale.value.startsWith('zh'));
const countrySearch = ref('');
const countryOpen = ref(false);
const selectedCountry = ref('');
const countryGroups = computed(() => {
    const keyword = countrySearch.value.toLowerCase().replace(/[\s+]/g, '');
    const groups = Object.entries(english.value ? codes.en : codes.zh);
    return groups.map(([initial, entries]) => ({
        initial,
        entries: entries.filter(entry => entry.toLowerCase().replace(/[\s+\-]/g, '').includes(keyword)),
    })).filter(group => group.entries.length);
});
function chooseCountry(entry) {
    selectedCountry.value = entry;
    countryOpen.value = false;
    countrySearch.value = '';
}
const optionSections = [
    '单个演示', '两两混合', '三三混合', '四四混合', '全部混合',
].map((title, index) => ({
    title,
    options: captchaOptions.filter(option => option.groups.length === index + 1),
}));
const selectedOption = ref(captchaOptions[captchaOptions.length - 1]);
const minimumLength = computed(() => Math.max(4, selectedOption.value.groups.length));
const captchaLength = ref(minimumLength.value);
const captcha = ref(createCaptcha(selectedOption.value, captchaLength.value));
const captchaInput = ref('');
const captchaResult = ref('等待输入校验');
function redrawCaptcha(status = '已刷新') {
    captcha.value = createCaptcha(selectedOption.value, captchaLength.value);
    captchaInput.value = '';
    captchaResult.value = status;
}
function chooseOption(option) {
    selectedOption.value = option;
    captchaLength.value = Math.max(captchaLength.value, minimumLength.value);
    redrawCaptcha('等待输入校验');
}
function changeLength(offset) {
    captchaLength.value = Math.max(minimumLength.value, Math.min(8, captchaLength.value + offset));
    redrawCaptcha('等待输入校验');
}
const actions = [
    { id: 'serial', title: '串行依赖' },
    { id: 'parallel', title: '并发聚合' },
    { id: 'fallback', title: '失败回退' },
    { id: 'partial', title: '部分成功' },
    { id: 'race', title: '竞争与超时' },
];
const running = ref('');
const logs = ref([]);
const timeoutHandles = new Set();
let generation = 0;
onUnmounted(() => {
    for (const handle of timeoutHandles)
        clearTimeout(handle);
    timeoutHandles.clear();
});
function log(message) {
    logs.value = [...logs.value, message];
}
function fixture(name, delay, fails = false) {
    const operation = generation;
    log(`开始 ${name}`);
    return new Promise((resolve, reject) => {
        const handle = setTimeout(() => {
            timeoutHandles.delete(handle);
            if (operation === generation)
                log(`${fails ? '失败' : '完成'} ${name}`);
            if (fails) {
                reject(new Error(name));
            }
            else {
                resolve(name);
            }
        }, delay);
        timeoutHandles.add(handle);
    });
}
async function run(action) {
    if (running.value)
        return;
    generation += 1;
    logs.value = [];
    running.value = action.title;
    try {
        switch (action.id) {
            case 'serial': {
                const profile = await fixture('用户资料 #42', 270);
                const list = await fixture(`${profile} → 订单列表`, 330);
                log(`串行结果 ${list}`);
                break;
            }
            case 'parallel': {
                const result = await Promise.all([fixture('推荐', 440), fixture('活动', 240), fixture('收件箱', 330)]);
                log(`聚合 ${result.join(' · ')}`);
                break;
            }
            case 'fallback': {
                const result = await fixture('主服务', 330, true).catch(() => fixture('本地缓存', 180));
                log(`显示 ${result}`);
                break;
            }
            case 'partial': {
                const results = await Promise.allSettled([
                    fixture('推荐', 300), fixture('通知', 360, true), fixture('活动', 240),
                ]);
                const passed = results.flatMap(result => result.status === 'fulfilled' ? [result.value] : []);
                log(`保留 ${passed.join(' · ')}`);
                break;
            }
            case 'race': {
                const result = await Promise.race([fixture('慢服务', 900), fixture('超时兜底', 300)]);
                log(`先完成 ${result}`);
                break;
            }
        }
    }
    finally {
        running.value = '';
    }
}
function clearPromiseLogs() {
    generation += 1;
    logs.value = [];
}
</script>

<template>
  <div class="lab utility-lab">
    <template v-if="id === 'CNIDDemoVC'">
      <div class="lab-card stack">
        <span class="lab-headline">中国大陆公民身份证号码校验</span>
        <input v-model="identity" placeholder="请输入 15 位或 18 位身份证号码" maxlength="22" />
        <div class="lab-row">
          <button class="secondary" @click="fillExample">自动填入示例</button>
          <button @click="checkIdentity">开始校验</button>
        </div>
        <span class="lab-caption">号码仅在当前页面校验，检查格式、出生日期及校验位。</span>
        <span v-if="identityResult" class="lab-output" :class="{ 'lab-error': identityInvalid }">{{ identityResult }}</span>
      </div>
    </template>
    <template v-else-if="id === 'JobsSwiftCountryCodeCtrlDemoVC'">
      <div class="lab-card stack">
        <button class="secondary" @click="countryOpen = !countryOpen">
          {{ selectedCountry || (english ? 'Choose a country or region' : '选择国家／地区区号') }}
        </button>
        <input v-if="countryOpen" v-model="countrySearch" :placeholder="english ? 'Search name or code' : '搜索国家／地区或区号'" />
      </div>
      <div v-if="countryOpen" class="country-list">
        <span v-if="!countryGroups.length" class="lab-caption">{{ english ? 'No results' : '无匹配区号' }}</span>
        <div v-for="group in countryGroups" :key="group.initial" class="country-section">
          <span class="lab-caption">{{ group.initial || (english ? 'Common' : '常用') }}</span>
          <button v-for="entry in group.entries" :key="entry" class="secondary" @click="chooseCountry(entry)">{{ entry }}</button>
        </div>
      </div>
    </template>
    <template v-else-if="id === 'JobsSwiftGraphicCaptchaDemoVC'">
      <div class="lab-card stack">
        <div class="captcha" aria-label="图形验证码">
          <span v-for="(glyph, index) in captcha" :key="index" class="glyph">{{ glyph }}</span>
          <div v-for="index in 7" :key="index" class="captcha-line" :style="{ top: `${index * 8}px` }" />
        </div>
        <div class="lab-row">
          <span>长度 {{ captchaLength }}</span>
          <button class="secondary" :disabled="captchaLength <= minimumLength" @click="changeLength(-1)">−</button>
          <button class="secondary" :disabled="captchaLength >= 8" @click="changeLength(1)">+</button>
        </div>
        <input v-model="captchaInput" maxlength="8" placeholder="输入图形验证码" />
        <div class="lab-row">
          <button class="secondary" @click="redrawCaptcha()">刷新</button>
          <button @click="captchaResult = captcha === captchaInput ? '校验通过' : '校验失败'">校验</button>
        </div>
        <span class="lab-caption" role="status">{{ captchaResult }}</span>
      </div>
      <div v-for="section in optionSections" :key="section.title" class="lab-card stack">
        <span class="lab-headline">{{ section.title }}</span>
        <button v-for="option in section.options" :key="option.mask" :class="{ secondary: selectedOption.mask !== option.mask }" @click="chooseOption(option)">
          {{ option.title }}
        </button>
      </div>
    </template>
    <template v-else>
      <div class="lab-card stack">
        <span class="lab-headline">{{ running || '空闲' }}</span>
        <button v-for="action in actions" :key="action.id" :disabled="Boolean(running)" @click="run(action)">{{ action.title }}</button>
        <button class="secondary" :disabled="Boolean(running) || !logs.length" @click="clearPromiseLogs">清空日志</button>
      </div>
      <div class="lab-card stack" aria-live="polite">
        <span class="lab-headline">运行日志</span>
        <span v-for="(line, index) in logs" :key="index" class="lab-output">{{ line }}</span>
        <span v-if="!logs.length" class="lab-caption">选择一条异步执行路径。</span>
      </div>
    </template>
  </div>
</template>

<style src="../../lab.css"></style>
<style scoped>
.stack { display: flex; flex-direction: column; gap: 9px; }
.country-list { height: min(52vh, 560px); }
.country-section { display: flex; flex-direction: column; gap: 3px; margin-bottom: 10px; }
.country-section button { text-align: left; }
.captcha {
  position: relative;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  min-height: 65px;
  border-radius: 9px;
  background: var(--bg, #fff);
}
.glyph { color: var(--accent); font-size: 24px; font-weight: 700; transform: rotate(-14deg); }
.glyph:nth-child(even) { color: var(--text); transform: rotate(11deg); }
.captcha-line { position: absolute; left: 10%; width: 80%; height: 1px; background: var(--muted); opacity: .22; transform: rotate(-8deg); pointer-events: none; }
.captcha-line:nth-child(even) { transform: rotate(6deg); }
</style>
