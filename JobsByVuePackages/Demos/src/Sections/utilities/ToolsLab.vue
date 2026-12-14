<script setup>
import { browser } from '@jobs-vue/shell/browser';
import { computed, nextTick, onUnmounted, ref, watch } from 'vue';
import { compressString, decompressString } from './textArchive.js';
const props = defineProps({ id: { type: String, required: true } });
const output = ref('');
const error = ref('');
let disposed = false;
let revision = 0;
const active = (request) => !disposed && request === revision;
function describe(reason) {
    if (reason instanceof Error)
        return reason.message;
    if (reason && typeof reason === 'object' && 'errMsg' in reason)
        return String(reason.errMsg);
    return String(reason);
}
function show(value) {
    output.value = value;
    error.value = '';
}
const unpack = ref(false);
const plain = ref('这是一个需要压缩的字符串');
const packed = ref('');
const decodeInput = ref('');
const decoded = ref('');
let previousPacked = '';
function archive() {
    error.value = '';
    try {
        if (unpack.value) {
            decoded.value = decompressString(decodeInput.value);
        }
        else {
            packed.value = compressString(plain.value);
            if (!decodeInput.value || decodeInput.value === previousPacked) {
                decodeInput.value = packed.value;
                decoded.value = '';
            }
            previousPacked = packed.value;
        }
    }
    catch (reason) {
        if (unpack.value)
            decoded.value = '';
        else
            packed.value = '';
        error.value = describe(reason);
    }
}
const sampleText = '财神到，四季发财！！！！';
const clipboard = ref('');
function copy(value) {
    const request = ++revision;
    if (!navigator.clipboard?.writeText) {
        error.value = '当前浏览器上下文无法写入剪贴板，请手动复制。';
        return;
    }
    browser.setClipboardData({
        data: value,
        success() { if (active(request))
            show('已复制到剪贴板'); },
        fail(reason) { if (active(request))
            error.value = describe(reason); },
    });
}
function paste() {
    const request = ++revision;
    if (!navigator.clipboard?.readText) {
        error.value = '当前浏览器上下文无法读取剪贴板，请手动粘贴。';
        return;
    }
    browser.getClipboardData({
        success(result) {
            if (!active(request))
                return;
            clipboard.value = result.data;
            show(result.data ? '已读取剪贴板' : '剪贴板为空');
        },
        fail(reason) { if (active(request))
            error.value = describe(reason); },
    });
}
const ranges = [
    [0, 20, false], [0, 30, true], [4, 9, false], [4, 9, true], [2, 9, true],
    [3, 7, true], [0, 100, false], [0, 100, true], [100, 200, false], [100, 200, true],
];
const roll = ([low, high, inclusive]) => low + Math.floor(Math.random() * (high - low + Number(inclusive)));
const numbers = ref(ranges.map(roll));
const dirty = { id: '42', name: 777, vip: 'true', score: '3.14', createdAt: '2024-08-20 10:00:00', homepage: '', avatarURL: 'https://example.com/avatar.png' };
const clean = { id: 42, name: 'Jobs', vip: true, score: 3.14, createdAt: 1724148000, homepage: 'https://example.com', avatarURL: null };
const jsonInput = ref(JSON.stringify(dirty, null, 2));
function decodeJSON(sample) {
    if (sample)
        jsonInput.value = JSON.stringify(sample, null, 2);
    try {
        const raw = JSON.parse(jsonInput.value);
        if (!raw || typeof raw !== 'object' || Array.isArray(raw))
            throw new Error('根节点须为 JSON 对象');
        const fields = raw;
        const notices = [];
        const numberValue = (key, integer = false) => {
            const input = fields[key];
            const numeric = typeof input === 'number' ? input : typeof input === 'string' && input.trim() ? Number(input) : Number.NaN;
            if (!Number.isFinite(numeric) || (integer && !Number.isSafeInteger(numeric))) {
                notices.push(key + '：使用默认值 0');
                return 0;
            }
            if (typeof input === 'string')
                notices.push(key + '：字符串转数字');
            return numeric;
        };
        function textValue() {
            const value = fields.name;
            if (typeof value === 'string')
                return value;
            if (typeof value === 'number' || typeof value === 'boolean') {
                notices.push('name：转换为字符串');
                return String(value);
            }
            notices.push('name：使用默认空字符串');
            return '';
        }
        const value = fields.vip;
        const flag = typeof value === 'boolean' ? value : ['true', '1'].includes(String(value).trim().toLowerCase());
        if (typeof value !== 'boolean')
            notices.push('vip：转换为布尔值，未知值使用 false');
        const timestamp = fields.createdAt;
        const date = typeof timestamp === 'number' ? new Date(timestamp * 1000)
            : typeof timestamp === 'string' ? new Date(timestamp.replace(' ', 'T')) : new Date(Number.NaN);
        if (Number.isNaN(+date))
            notices.push('createdAt：使用 Unix 纪元');
        else if (typeof timestamp === 'string')
            notices.push('createdAt：字符串转日期');
        const urlValue = (key, fallback) => {
            const item = fields[key];
            if (typeof item === 'string' && /^https?:\/\/[^\s/?#@]+(?:[/?#][^\s]*)?$/.test(item))
                return item;
            if (item != null || fallback)
                notices.push(key + '：无效地址，使用默认值');
            return fallback;
        };
        const normalized = {
            id: numberValue('id', true), name: textValue(), vip: flag, score: numberValue('score'),
            createdAt: (Number.isNaN(+date) ? new Date(0) : date).toISOString(),
            homepage: urlValue('homepage', 'about:blank'), avatarURL: urlValue('avatarURL', null),
        };
        show(JSON.stringify(normalized, null, 2) + (notices.length ? '\n\n转换记录\n' + notices.join('\n') : ''));
    }
    catch (reason) {
        error.value = describe(reason);
        output.value = '';
    }
}
const snowflakeEpoch = 1_662_278_876_498;
const snowflakeCount = 1_000_000;
const snowflakeRunning = ref(false);
const progress = ref(0);
let previousTime = 0;
let sequence = 0;
let tick;
function stopSnowflake() {
    clearTimeout(tick);
    snowflakeRunning.value = false;
}
function startSnowflake() {
    if (snowflakeRunning.value)
        return;
    if (typeof BigInt !== 'function') {
        error.value = '当前宿主不支持精确的 64 位整数运算。';
        return;
    }
    let last = '';
    const started = Date.now();
    const worker = BigInt(4 * 2 ** 17 + 30 * 2 ** 12);
    const factor = BigInt(2 ** 22);
    progress.value = 0;
    snowflakeRunning.value = true;
    show('生成中…');
    function next() {
        if (!snowflakeRunning.value || disposed)
            return;
        const end = Math.min(snowflakeCount, progress.value + 4000);
        let count = progress.value;
        for (; count < end; ++count) {
            const now = Date.now();
            if (now < previousTime) {
                stopSnowflake();
                error.value = '系统时钟回退，已停止生成以免出现重复 ID。';
                return;
            }
            if (now === previousTime && sequence >= 4095)
                break;
            sequence = now === previousTime ? sequence + 1 : 0;
            previousTime = now;
            last = String(BigInt(now - snowflakeEpoch) * factor + worker + BigInt(sequence));
        }
        progress.value = count;
        if (count < snowflakeCount) {
            tick = setTimeout(next, 0);
            return;
        }
        stopSnowflake();
        show('生成 ' + snowflakeCount + ' 个 ID\n耗时：' + ((Date.now() - started) / 1000).toFixed(3) + ' s\n最后一个 ID：' + last);
    }
    tick = setTimeout(next, 0);
}
const photos = ref([]);
const picker = ref();
const video = ref();
const cameraBusy = ref(false);
const cameraOpen = ref(false);
const cameraReady = ref(false);
const cameraAvailable = isSecureContext && Boolean(navigator.mediaDevices?.getUserMedia);
const filter = ref('none');
let stream;
let cameraRevision = 0;

function addPhotos(files) {
    const paths = files.map(file => URL.createObjectURL(file));
    const combined = [...paths, ...photos.value];
    combined.slice(12).forEach(path => URL.revokeObjectURL(path));
    photos.value = combined.slice(0, 12);
    error.value = '';
}

function selectFiles(event) {
    const files = Array.from(event.target.files ?? []).filter(file => file.type.startsWith('image/')).slice(0, 6);
    event.target.value = '';
    if (files.length) addPhotos(files);
}

function closeCamera() {
    cameraRevision += 1;
    stream?.getTracks().forEach(track => track.stop());
    stream = undefined;
    cameraOpen.value = false;
    cameraReady.value = false;
    cameraBusy.value = false;
}

async function openCamera() {
    if (!cameraAvailable || cameraBusy.value || cameraOpen.value) return;
    const request = ++cameraRevision;
    cameraBusy.value = true;
    error.value = '';
    try {
        const captured = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
        if (disposed || request !== cameraRevision) {
            captured.getTracks().forEach(track => track.stop());
            return;
        }
        stream = captured;
        cameraOpen.value = true;
        await nextTick();
        if (video.value && request === cameraRevision) video.value.srcObject = captured;
    }
    catch (reason) {
        if (request === cameraRevision) error.value = describe(reason);
    }
    finally {
        if (request === cameraRevision) cameraBusy.value = false;
    }
}

function takePhoto() {
    const current = video.value;
    if (!current?.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = current.videoWidth;
    canvas.height = current.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.drawImage(current, 0, 0);
    const request = cameraRevision;
    canvas.toBlob(image => {
        if (request !== cameraRevision || disposed) return;
        if (!image) {
            error.value = '无法生成照片，请重试。';
            return;
        }
        addPhotos([image]);
        closeCamera();
    }, 'image/jpeg', 0.9);
}

function clearPhotos() {
    photos.value.forEach(path => URL.revokeObjectURL(path));
    photos.value = [];
}

function viewPhoto(current) {
    const image = document.createElement('img');
    image.src = current;
    image.alt = '照片预览';
    image.style.maxWidth = '100%';
    image.style.maxHeight = '65dvh';
    image.style.filter = filter.value;
    browser.showModal({
        title: '照片预览',
        content: image,
        showCancel: false,
        confirmText: '关闭',
    });
}
const address = ref('https://www.apple.com/');
const urlSupported = computed(() => /^https?:\/\/[^\s/?#@]+(?:[/?#][^\s]*)?$/.test(address.value.trim()));
function openAddress() {
    if (!urlSupported.value) {
        error.value = '请输入完整的 HTTP 或 HTTPS 地址。';
        return;
    }
    const link = document.createElement('a');
    link.href = address.value.trim();
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
    show('已交给浏览器打开');
}
watch(() => props.id, () => {
    ++revision;
    stopSnowflake();
    closeCamera();
    clearPhotos();
    show('');
});
onUnmounted(() => {
    disposed = true;
    stopSnowflake();
    closeCamera();
    clearPhotos();
});
</script>

<template>
  <div class="lab">
    <template v-if="id === 'JobsStringCompressionDemoVC'">
      <div class="lab-row">
        <button :class="{ secondary: unpack }" @click="unpack = false; error = ''">字符串压缩</button>
        <button :class="{ secondary: !unpack }" @click="unpack = true; error = ''">字符串解压</button>
      </div>
      <div class="lab-card tool-fields">
        <span class="lab-caption">{{ unpack ? '压缩后字符串' : '原始字符串' }}</span>
        <textarea v-if="unpack" v-model="decodeInput" :maxlength="2000000" auto-height />
        <textarea v-else v-model="plain" :maxlength="2000000" auto-height />
        <button @click="archive">{{ unpack ? '开始解压' : '开始压缩' }}</button>
      </div>
      <div class="lab-card">
        <span class="lab-headline">{{ unpack ? '原始字符串' : '压缩后字符串' }}</span>
        <span class="lab-output" selectable>{{ (unpack ? decoded : packed) || '（空）' }}</span>
      </div>
    </template>

    <template v-else-if="id === 'JobsClipboardCueDemoVC'">
      <span class="lab-caption">Clipboard API 由浏览器授权。可使用系统的复制和粘贴操作。</span>
      <div class="lab-card tool-fields">
        <span class="lab-caption">复制示例</span>
        <span>{{ sampleText }}</span>
        <button @click="copy(sampleText)" v-longpress="() => { copy(sampleText) }">复制示例</button>
      </div>
      <div class="lab-card tool-fields">
        <span class="lab-caption">粘贴内容</span>
        <textarea v-model="clipboard" placeholder="长按粘贴，或点击下方读取剪贴板" auto-height />
        <button class="secondary" @click="paste">读取剪贴板</button>
      </div>
    </template>

    <template v-else-if="id === 'JobsRandomNumberDemoVC'">
      <span class="lab-caption">Math.random() · 普通随机数，适合教学与界面演示。</span>
      <button @click="numbers = ranges.map(roll)">重新生成随机数</button>
      <button v-for="([min, max, inclusive], index) in ranges" :key="index" class="secondary random-row"
        :aria-label="`${min} 至 ${max}，重新生成该随机数`" @click="numbers[index] = roll(ranges[index])">
        <div class="random-label">
          <span>{{ min }} ≤ n {{ inclusive ? '≤' : '<' }} {{ max }}</span>
        </div>
        <span>{{ numbers[index] }}</span>
      </button>
    </template>

    <template v-else-if="id === 'SafeCodableDemoVC'">
      <div class="lab-card tool-fields">
        <span class="lab-caption">输入 JSON</span>
        <textarea v-model="jsonInput" :maxlength="16000" auto-height />
      </div>
      <div class="lab-row">
        <button @click="decodeJSON(dirty)">脏数据</button>
        <button class="secondary" @click="decodeJSON(clean)">规范数据</button>
        <button class="secondary" @click="decodeJSON()">解码当前输入</button>
      </div>
    </template>

    <template v-else-if="id === 'SnowflakeDemoVC'">
      <div class="lab-card">
        <span class="lab-headline">雪花算法</span>
        <span class="lab-caption">当前进程内生成 {{ snowflakeCount }} 个精确 ID。</span>
        <progress max="100" v-if="snowflakeRunning" :value="progress * 100 / snowflakeCount" />
        <span v-if="snowflakeRunning" class="lab-output">{{ progress }} / {{ snowflakeCount }}</span>
      </div>
      <div class="lab-row">
        <button :disabled="snowflakeRunning" @click="startSnowflake">开始生成</button>
        <button v-if="snowflakeRunning" class="danger" @click="stopSnowflake(); show('已取消 · 已生成 ' + progress + ' 个')">取消</button>
      </div>
    </template>

    <template v-else-if="id === 'PhotoAlbumDemoVC'">
      <input ref="picker" type="file" accept="image/*" multiple hidden @change="selectFiles" />
      <div class="lab-row">
        <button @click="picker?.click()">选择本地图片</button>
        <button class="secondary" :disabled="!cameraAvailable || cameraBusy || cameraOpen" @click="openCamera">{{ cameraBusy ? '等待相机权限…' : '打开相机' }}</button>
        <button class="secondary" :disabled="!photos.length" @click="clearPhotos">清空列表</button>
      </div>
      <span class="lab-caption">{{ cameraAvailable ? '相机需由浏览器授权。照片仅保存在当前页面。' : '此浏览器上下文无法访问相机。可选择本地图片。' }}</span>
      <div v-if="cameraOpen" class="lab-card tool-fields">
        <video ref="video" autoplay playsinline muted aria-label="实时相机画面" @loadeddata="cameraReady = true" />
        <div class="lab-row">
          <button :disabled="!cameraReady" @click="takePhoto">拍照</button>
          <button class="secondary" @click="closeCamera">关闭相机</button>
        </div>
      </div>
      <div class="lab-card">
        <span class="lab-headline">照片预览</span>
        <span v-if="!photos.length" class="lab-caption">暂无照片，请选择本地图片或使用相机。</span>
        <template v-else>
          <label class="tool-fields">CSS 滤镜
            <select v-model="filter">
              <option value="none">原图</option>
              <option value="grayscale(1)">黑白</option>
              <option value="sepia(.8)">暖色</option>
              <option value="contrast(1.3)">高对比</option>
            </select>
          </label>
          <div class="photo-grid">
            <button v-for="(photo, index) in photos" :key="photo" type="button" class="secondary" :aria-label="'预览图片 ' + (index + 1)" @click="viewPhoto(photo)">
              <img :src="photo" alt="" :style="{ filter }" />
            </button>
          </div>
        </template>
      </div>
    </template>

    <template v-else-if="id === 'JobsOpenDemoVC'">
      <div class="lab-card tool-fields">
        <span class="lab-caption">网页链接</span>
        <input v-model="address" placeholder="https://www.apple.com/" @keydown.enter.prevent="openAddress" />
      </div>
      <div class="lab-row">
        <button @click="openAddress">打开链接</button>
        <button class="secondary" :disabled="!urlSupported" @click="copy(address.trim())">复制链接</button>
      </div>
    </template>

    <div v-if="error || output" class="lab-card">
      <span class="lab-headline">结果</span>
      <span class="lab-output" :class="{ 'lab-error': !!error }" selectable>{{ error || output }}</span>
    </div>
  </div>
</template>

<style src="../../lab.css"></style>
<style scoped>
.tool-fields { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.random-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; border: 1px solid var(--border, #dadde4); text-align: left; overflow-wrap: anywhere; }
.random-label { flex: 1; min-width: 0; }
.photo-grid { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 10px; }
.photo-grid button { display: block; flex: 0 0 92px; padding: 0; min-height: 0; overflow: hidden; }
.photo-grid img { display: block; width: 92px; height: 92px; object-fit: cover; }
.tool-fields video { width: 100%; max-height: 360px; background: black; }
</style>
