<script setup>
import { browser } from '@jobs-vue/shell/browser';
import { computed, onMounted, onUnmounted, ref } from 'vue';
const props = defineProps({ id: { type: String, required: true } });
const appId = 'jobs.learning.microapp';
const packageVersion = '1.0.0';
const namespace = 'jobs-vue.container.';
const originalDraft = '来自微应用的草稿';
const bridgeProtocol = 'JobsUniMicroApp.v1';
const output = ref('');
const error = ref(false);
function show(message, failed = false) {
    output.value = message;
    error.value = failed;
}
function run(action) {
    try {
        show(action());
    }
    catch (reason) {
        show(reason instanceof Error ? reason.message : String(reason), true);
    }
}
let h5 = false;
h5 = true;
function readDraft(bucket) {
    const stored = browser.getStorageSync(namespace + bucket);
    return typeof stored === 'string' && stored !== '' ? stored : undefined;
}
const microDraft = ref(originalDraft);
const frame = ref();
const frameVersion = ref(0);
const frameReady = ref(false);
const frameURL = computed(() => {
    const url = new URL('static/jobs-container/microapp.html', document.baseURI);
    url.searchParams.set('host', location.origin);
    return url.href;
    return '';
});
function bridge(action, payload) {
    switch (action) {
        case 'getHostInfo':
            return 'getHostInfo 成功\nJobs Vue 3 Web\n' + appId + ' · v' + packageVersion;
        case 'saveDraft':
            if (typeof payload !== 'string' || payload.length > 1024 || !payload.trim()) {
                throw new Error('已拒绝草稿：请输入 1–1024 个字符。');
            }
            browser.setStorageSync(namespace + 'microapp.draft', payload);
            return 'saveDraft 成功\n' + payload;
        default:
            throw new Error('已拒绝 Bridge：能力未列入白名单。');
    }
}
function sendBridgeAction(action, payload) {
    const target = frame.value?.contentWindow;
    if (target) {
        target.postMessage({ protocol: bridgeProtocol, kind: 'invoke', action, payload }, '*');
        return;
    }
    if (!h5)
        run(() => bridge(action, payload));
}
function receiveBridgeMessage(event) {
    const target = frame.value?.contentWindow;
    if (!target || event.source !== target || event.origin !== 'null')
        return;
    const request = event.data;
    if (!request || typeof request !== 'object' || !('protocol' in request) || request.protocol !== bridgeProtocol)
        return;
    if (!('kind' in request) || request.kind !== 'request' || !('action' in request))
        return;
    run(() => bridge(request.action, 'payload' in request ? request.payload : undefined));
    target.postMessage({ protocol: bridgeProtocol, kind: 'result', message: output.value }, '*');
}
function reloadMicroApp() {
    frameReady.value = false;
    frameVersion.value += 1;
    microDraft.value = originalDraft;
    show('已重新加载内置业务包。');
}
const accounts = ['A', 'B'];
const account = ref('A');
const count = ref(0);
const webDrafts = ref({});
const nameForAccount = (value) => namespace + 'account.' + value;
const sessionFrames = {};
function sessionURL(value) {
    const url = new URL('static/jobs-container/session.html', document.baseURI);
    url.searchParams.set('host', location.origin);
    url.searchParams.set('account', value);
    return url.href;
    return '';
}
function registerSessionFrame(value, element) {
    if (element instanceof HTMLIFrameElement)
        sessionFrames[value] = element;
    else
        delete sessionFrames[value];
}
function updateSessionFrame(value) {
    sessionFrames[value]?.contentWindow?.postMessage({
        protocol: 'JobsUniSession.v1',
        account: value,
        count: webDrafts.value[value],
    }, '*');
}
function accountCount(value) {
    const stored = browser.getStorageSync(nameForAccount(value));
    return typeof stored === 'number' && Number.isSafeInteger(stored) ? stored : 0;
}
function selectAccount(next) {
    run(() => {
        count.value = accountCount(next);
        account.value = next;
        return '当前账户 ' + next + ' · 本地计数 ' + count.value;
    });
}
function changeAccount(delta) {
    run(() => {
        const next = accountCount(account.value) + delta;
        if (!Number.isSafeInteger(next))
            throw new Error('本地计数超出范围。');
        browser.setStorageSync(nameForAccount(account.value), next);
        count.value = next;
        webDrafts.value[account.value] = next;
        updateSessionFrame(account.value);
        return '已保存账户 ' + account.value + ' 的计数 ' + next;
    });
}
function resetAccount() {
    run(() => {
        browser.removeStorageSync(nameForAccount(account.value));
        delete webDrafts.value[account.value];
        count.value = 0;
        updateSessionFrame(account.value);
        return '已清空账户 ' + account.value + ' 的本地数据。';
    });
}
const signedIn = ref(false);
function toggleLogin() {
    signedIn.value = !signedIn.value;
    show(signedIn.value ? '教学账号 learning-user 已登录。' : '已退出教学账号。');
}
function describePackage() {
    show('appId ' + appId + '\n版本 ' + packageVersion + '\n入口 microapp.html\n应用内置包');
}
function openPackage(requestedId) {
    if (!signedIn.value || requestedId !== appId) {
        show(!signedIn.value ? '已拒绝打开：请先登录教学账号。' : '已拒绝打开：appId 未注册。', true);
        return;
    }
    window.location.hash = 'demo/JobsMicroApplicationDemoVC';
    show('已打开注册的本地微应用。');
}
const moduleId = ref('module-a');
const path = ref('draft.txt');
const sandboxText = ref('');
const sandboxSaved = ref();
function keepFieldValue(event, field) {
    const value = event.target?.value;
    if (typeof value === 'string') {
        const model = field === 'path' ? path : sandboxText;
        model.value = value;
    }
}
function sandboxBucket() {
    const parts = path.value.split('/');
    if (path.value.length > 128 || parts.some(part => !/^[\w.-]{1,48}$/.test(part) || part === '.' || part === '..')) {
        throw new Error('路径无效：请填写当前模块内的相对文件名。');
    }
    return 'sandbox.' + moduleId.value + '/' + path.value;
}
function sandboxAction(action) {
    run(() => {
        const bucket = sandboxBucket();
        if (action === 'save') {
            if (!sandboxText.value.trim())
                throw new Error('请输入草稿内容。');
            browser.setStorageSync(namespace + bucket, sandboxText.value);
        }
        else if (action === 'remove') {
            browser.removeStorageSync(namespace + bucket);
        }
        sandboxSaved.value = readDraft(bucket);
        sandboxText.value = sandboxSaved.value ?? '';
        return moduleId.value + '/' + path.value + ' · ' + (sandboxSaved.value === undefined ? '无记录' : '已读取草稿');
    });
}
function switchModule() {
    moduleId.value = moduleId.value === 'module-a' ? 'module-b' : 'module-a';
    sandboxSaved.value = undefined;
    sandboxText.value = '';
    sandboxAction('read');
}
const pwaBusy = ref(false);
const pwaPage = ref('');
const pwaVersion = ref(0);
const pwaReady = ref(false);
async function pwaAction(action) {
    if (pwaBusy.value)
        return;
    if (!isSecureContext || !('serviceWorker' in navigator) || !('caches' in window)) {
        show('需要 HTTPS 或 localhost，且浏览器须支持 Service Worker 与 Cache Storage。', true);
        return;
    }
    pwaBusy.value = true;
    const worker = new URL('static/jobs-container/offline/worker.js', document.baseURI);
    const scope = new URL('./', worker).href;
    const cacheName = 'jobs-uni-container-offline-v1:' + scope;
    const offline = new URL('index.html', scope).href;
    const note = new URL('note.txt', scope).href;
    try {
        let registration = await navigator.serviceWorker.getRegistration(offline);
        if (registration?.scope !== scope)
            registration = undefined;
        if (action === 'reset') {
            if (registration && !await registration.unregister())
                throw new Error('无法注销离线示例工作线程。');
            pwaPage.value = '';
            pwaReady.value = false;
            await caches.delete(cacheName);
            show('已注销示例工作线程并清空其缓存。');
            return;
        }
        if (action === 'register') {
            registration = await navigator.serviceWorker.register(worker.href, { scope });
            await waitForWorker(registration);
        }
        const [page, resource] = await Promise.all([
            caches.match(offline, { cacheName }),
            caches.match(note, { cacheName }),
        ]);
        pwaReady.value = registration?.active?.state === 'activated' && Boolean(page && resource);
        if (pwaReady.value && (action === 'register' || action === 'refresh')) {
            pwaPage.value = offline;
            pwaVersion.value += 1;
        }
        show('工作线程 ' + (registration?.active?.state ?? '未注册')
            + '\n离线页 ' + (page ? '已缓存' : '未缓存')
            + '\n离线资源 ' + (resource ? '已缓存' : '未缓存'));
    }
    catch (reason) {
        show(reason instanceof Error ? reason.message : String(reason), true);
    }
    finally {
        pwaBusy.value = false;
    }
}
async function waitForWorker(registration) {
    for (let attempt = 0; attempt < 60; attempt += 1) {
        if (registration.active?.state === 'activated')
            return;
        await new Promise(resolve => setTimeout(resolve, 150));
    }
    throw new Error('离线工作线程尚未生效，请重新查看状态。');
}
onMounted(() => {
    if (props.id === 'JobsMultiSessionDemoVC')
        selectAccount('A');
    if (props.id === 'JobsSandboxDemoVC')
        sandboxAction('read');
    if (props.id === 'JobsMicroApplicationDemoVC')
        window.addEventListener('message', receiveBridgeMessage);
    if (props.id === 'JobsPWADemoVC')
        void pwaAction('inspect');
});
onUnmounted(() => {
    if (props.id === 'JobsMicroApplicationDemoVC')
        window.removeEventListener('message', receiveBridgeMessage);
});
</script>

<template>
  <div class="lab">
    <template v-if="id === 'JobsMicroApplicationDemoVC'">
      <span class="lab-caption">{{ h5 ? '内置网页只可调用宿主信息和草稿保存两项能力。' : '此端通过本地界面运行相同的白名单处理和持久化，不启动内嵌网页。' }}</span>
      <div class="lab-row">
        <button :disabled="h5 && !frameReady" @click="sendBridgeAction('getHostInfo')">读取宿主信息</button>
        <button :disabled="h5 && !frameReady" @click="sendBridgeAction('unregistered')">调用未注册能力</button>
        <button :disabled="h5 && !frameReady" @click="sendBridgeAction('saveDraft', 42)">提交错误草稿参数</button>
        <button class="secondary" @click="reloadMicroApp">重新加载业务包</button>
        <button class="secondary" @click="run(() => readDraft('microapp.draft') ?? '没有已保存的草稿。')">读取已保存草稿</button>
      </div>
      <iframe :key="frameVersion" ref="frame" :src="frameURL" class="container-frame"
        title="教学微应用" sandbox="allow-scripts" @load="frameReady = true" />
      <div v-if="!h5" class="lab-card container-fields">
        <span class="lab-headline">教学微应用</span>
        <input v-model="microDraft" maxlength="1024" aria-label="微应用草稿" />
        <button @click="sendBridgeAction('saveDraft', microDraft)">保存草稿</button>
      </div>
    </template>

    <template v-else-if="id === 'JobsMultiSessionDemoVC'">
      <span class="lab-caption">本地计数按账户保存。当前页的临时草稿在离开页面时结束。</span>
      <div class="lab-row">
        <button :class="{ secondary: account !== 'A' }" @click="selectAccount('A')">切换到账户 A</button>
        <button :class="{ secondary: account !== 'B' }" @click="selectAccount('B')">切换到账户 B</button>
      </div>
      <div class="lab-card">
        <span class="lab-headline">账户 {{ account }}</span>
        <span class="lab-output">本地计数 {{ count }} · 会话草稿 {{ webDrafts[account] ?? '未写入' }}</span>
      </div>
      <div class="lab-row">
        <button @click="changeAccount(1)">当前账户 +1</button>
        <button @click="changeAccount(-1)">当前账户 −1</button>
        <button class="secondary" @click="selectAccount(account)">读取当前账户</button>
        <button class="danger" @click="resetAccount">清空当前账户</button>
      </div>
      <iframe v-for="name in accounts" v-show="account === name" :key="name"
        :ref="element => registerSessionFrame(name, element)" :src="sessionURL(name)" :title="'账户 ' + name + ' 的 Web 会话'"
        class="container-frame session-frame" sandbox="allow-scripts" @load="updateSessionFrame(name)" />
    </template>

    <template v-else-if="id === 'JobsMPaaSDemoVC'">
      <span class="lab-caption">本地教学适配器提供账号、应用注册目录及内置包路由。</span>
      <div class="lab-card">
        <span class="lab-headline">{{ signedIn ? 'learning-user' : '未登录' }}</span>
        <span class="lab-caption">教学会话 · 本地应用注册目录</span>
      </div>
      <div class="lab-row">
        <button @click="toggleLogin">{{ signedIn ? '退出教学账号' : '登录教学账号' }}</button>
        <button class="secondary" @click="describePackage">读取注册目录与本地包</button>
        <button @click="openPackage(appId)">打开已注册微应用</button>
        <button class="secondary" @click="openPackage('unregistered.app')">打开未注册应用</button>
      </div>
    </template>

    <template v-else-if="id === 'JobsSandboxDemoVC'">
      <span class="lab-caption">两个模块拥有各自的本地存储命名空间。相对文件名用于定位模块内的草稿。</span>
      <div class="lab-card container-fields">
        <span class="lab-headline">{{ moduleId }}</span>
        <input v-model="path" maxlength="128" aria-label="当前模块内的相对文件名" placeholder="draft.txt"
          @blur="keepFieldValue($event, 'path')" />
        <textarea :key="moduleId" v-model="sandboxText" maxlength="1024" aria-label="模块草稿" placeholder="输入模块草稿"
          @blur="keepFieldValue($event, 'text')" />
        <span class="lab-caption">已读取的内容</span>
        <span class="lab-output">{{ sandboxSaved ?? '无记录' }}</span>
      </div>
      <div class="lab-row">
        <button @click="switchModule">切换模块</button>
        <button @click="sandboxAction('save')">写入当前模块</button>
        <button class="secondary" @click="sandboxAction('read')">读取当前模块</button>
        <button class="danger" @click="sandboxAction('remove')">清空当前草稿</button>
      </div>
    </template>

    <template v-else>
      <span class="lab-caption">在 HTTPS 或 localhost 上缓存专用目录的离线页和资源，断网后可重载下方离线页。</span>
      <div class="lab-row">
        <button :disabled="pwaBusy" @click="pwaAction('register')">注册并打开离线页</button>
        <button class="secondary" :disabled="pwaBusy" @click="pwaAction('inspect')">查看工作线程与缓存</button>
        <button class="secondary" :disabled="pwaBusy || !pwaReady" @click="pwaAction('refresh')">重载离线页</button>
        <button class="danger" :disabled="pwaBusy" @click="pwaAction('reset')">清空此示例缓存</button>
      </div>
      <iframe v-if="pwaPage" :key="pwaVersion" :src="pwaPage" class="container-frame" title="PWA 离线页" />
      <template v-if="!h5">
        <span class="lab-caption">Service Worker 和 Cache Storage 由浏览器提供。此端可直接读取应用内置内容。</span>
        <button @click="show('已读取内置文本\nJobs Vue 3 容器离线示例')">读取内置文本</button>
      </template>
    </template>

    <div v-if="output" class="lab-card" aria-live="polite">
      <span class="lab-output" :class="{ 'lab-error': error }">{{ output }}</span>
    </div>
  </div>
</template>

<style src="./lab.css"></style>
<style scoped>
.container-fields { display: flex; flex-direction: column; gap: 10px; }
.container-fields .lab-headline { margin-bottom: 0; }
.container-frame { width: 100%; min-height: 245px; border: 1px solid var(--border, #dadde4); border-radius: 13px; box-sizing: border-box; }
.session-frame { min-height: 124px; }
</style>
