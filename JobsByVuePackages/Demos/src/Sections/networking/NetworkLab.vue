<script setup>
import { browser } from '@jobs-vue/shell/browser';
import { computed, onUnmounted, ref, watch } from 'vue';
const props = defineProps({ id: { type: String, required: true } });
const echo = 'https://httpbin.org';
const publicActions = [
    { id: 'requestAPI', name: '串行 Fetch 请求', method: 'GET', path: '/get', prior: '/uuid' },
    { id: 'uploadFile', name: 'FormData 上传图片', method: 'UPLOAD', path: '/post' },
    { id: 'concurrentRequests', name: '并发 Fetch 请求', method: 'GET', path: '/uuid', count: 3 },
    { id: 'downloadToLocal', name: '下载并保存文件', method: 'DOWNLOAD', path: '/bytes/1048576' },
    { id: 'generalRequest', name: '延迟响应与取消', method: 'GET', path: '/delay/3' },
];
const methodNames = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'];
const methodActions = methodNames.map(method => ({
    id: method, name: method, method, path: '/anything/jobs-fetch-demo/' + method.toLowerCase(),
}));
const fixtureActions = [
    { id: 'GET', name: 'GET', method: 'GET', path: '/api/get/dashboard', fixture: true },
    { id: 'POST', name: 'POST', method: 'POST', path: '/api/post/orders', fixture: true },
    { id: 'PUT', name: 'PUT', method: 'PUT', path: '/api/put/profile', fixture: true },
    { id: 'PATCH', name: 'PATCH', method: 'PATCH', path: '/api/patch/settings', fixture: true },
    { id: 'DELETE', name: 'DELETE', method: 'DELETE', path: '/api/delete/order/ORD-DEMO-001', fixture: true },
    { id: 'UPLOAD', name: '上传模拟', method: 'UPLOAD', path: '/api/upload/file', fixture: true },
    { id: 'DOWNLOAD', name: '下载模拟', method: 'DOWNLOAD', path: '/api/download/file', fixture: true },
];
const actions = computed(() => {
    if (props.id === 'JobsWebSocketDemoVC')
        return [];
    const [route, feature] = props.id.split('.');
    const items = route === 'JobsNetworkingDemoVC' ? fixtureActions : route === 'YTKNetworkDemoVC' ? methodActions : publicActions;
    return feature ? items.filter(item => item.id === feature) : items;
});
const selected = ref('');
const current = computed(() => actions.value.find(item => item.id === selected.value) ?? actions.value[0]);
const payload = ref('{"name":"Jobs","client":"vue3-web"}');
const requestBase = ref(echo);
const testFile = ref('');
const downloaded = ref('');
const error = ref('');
const result = ref('');
const busy = ref(false);
let activeRun;
let disposed = false;
const secureTransportRequired = globalThis.location?.protocol === 'https:';
function readableError(reason) {
    if (reason instanceof Error)
        return reason.message;
    if (reason && typeof reason === 'object' && 'errMsg' in reason)
        return String(reason.errMsg);
    return String(reason);
}
function pending(run, start, release) {
    return new Promise((resolve, reject) => {
        let task;
        function clear() { run.cancel.delete(cancel); }
        function cancel() {
            clear();
            reject(new Error('请求已取消'));
            task?.abort();
        }
        run.cancel.add(cancel);
        try {
            task = start(value => {
                if (run.cancel.delete(cancel)) resolve(value);
                else release?.(value);
            }, reason => { clear(); reject(reason); });
        }
        catch (reason) {
            clear();
            reject(reason);
        }
    });
}
function stopRun(showMessage = true) {
    const run = activeRun;
    activeRun = undefined;
    if (!run)
        return;
    for (const cancel of Array.from(run.cancel))
        cancel();
    busy.value = false;
    if (showMessage)
        result.value = '请求已取消';
}
function preview(value) {
    const message = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
    return message?.slice(0, 8000) || '（无响应正文）';
}
function requiresBody(method) {
    return method === 'POST' || method === 'PUT' || method === 'PATCH';
}
function request(run, url, method, data) {
    return pending(run, (success, fail) => browser.request({
        url, method: method, timeout: 10_000,
        data, dataType: 'text',
        header: data === undefined ? undefined : { 'Content-Type': 'application/json' },
        success, fail,
    }));
}
function fixture(action, fail) {
    if (fail)
        throw new Error('本地模拟 · HTTP 400 · 请求参数不完整');
    const text = payload.value;
    let data;
    if (requiresBody(action.method)) {
        data = { saved: JSON.parse(text), updated: true };
    }
    else if (action.method === 'DELETE') {
        data = { orderID: 'ORD-DEMO-001', deleted: true };
    }
    else if (action.method === 'UPLOAD') {
        data = { name: 'fixture.txt', characters: text.length };
    }
    else if (action.method === 'DOWNLOAD') {
        data = { name: 'fixture.txt', content: '这是 Web Demo 的下载模拟内容。' };
    }
    else {
        data = { tab: 'overview', client: 'vue3-web', totalOrders: 18, fulfilledOrders: 16 };
    }
    const status = action.method === 'POST' ? 201 : 200;
    return '本地模拟 · HTTP ' + status + '\n' + preview({ method: action.method, path: action.path, data });
}
function endpoint(action) {
    return cleanBase.value ? cleanBase.value + action.path : '';
}
const cleanBase = computed(() => {
    try {
        const target = new URL(requestBase.value.trim());
        if (['http:', 'https:'].includes(target.protocol) && !target.username && !target.password && !target.search && !target.hash)
            return target.href.replace(/\/+$/, '');
    }
    catch { /* The form reports an invalid base URL. */ }
    return undefined;
});
const addressNotice = computed(() => {
    if (!current.value?.fixture && !cleanBase.value) return '请输入不含用户名、密码、查询或片段的 HTTP / HTTPS 服务基址。';
    return '';
});
function releaseDownload(response) {
    if (response.tempFilePath) URL.revokeObjectURL(response.tempFilePath);
}
async function execute(simulateError = false) {
    const action = current.value;
    if (!action || activeRun || (!action.fixture && !cleanBase.value))
        return;
    error.value = '';
    downloaded.value = '';
    result.value = '';
    if (action.fixture) {
        try {
            result.value = fixture(action, simulateError);
        }
        catch (reason) {
            error.value = readableError(reason);
        }
        return;
    }
    if (action.method === 'UPLOAD' && !testFile.value) {
        error.value = '请先选择测试图片。';
        return;
    }
    const run = { cancel: new Set() };
    const url = endpoint(action);
    activeRun = run;
    busy.value = true;
    try {
        if (action.method === 'UPLOAD') {
            const response = await pending(run, (success, fail) => browser.uploadFile({
                url, filePath: testFile.value, name: 'file', formData: { category: 'demo' },
                timeout: 10_000, success, fail,
            }));
            if (activeRun === run)
                result.value = 'POST ' + url + '\nHTTP ' + response.statusCode + '\n' + preview(response.data);
        }
        else if (action.method === 'DOWNLOAD') {
            const response = await pending(run, (success, fail) => browser.downloadFile({
                url, timeout: 10_000, success, fail,
            }), releaseDownload);
            if (activeRun !== run) {
                releaseDownload(response);
                return;
            }
            result.value = 'GET ' + url + '\nHTTP ' + response.statusCode;
            if (response.statusCode >= 200 && response.statusCode < 300 && response.tempFilePath) {
                downloaded.value = response.tempFilePath;
                result.value += '\n已取得临时文件。';
            }
        }
        else if (action.count) {
            const responses = await Promise.allSettled(Array.from({ length: action.count }, (_, index) => request(run, url + '?index=' + (index + 1), action.method)));
            if (activeRun === run)
                result.value = responses.map((item, index) => '请求 ' + (index + 1) + ' · ' + (item.status === 'fulfilled'
                    ? 'HTTP ' + item.value.statusCode + '\n' + preview(item.value.data) : readableError(item.reason))).join('\n\n');
        }
        else {
            let previous = '';
            if (action.prior) {
                const first = await request(run, cleanBase.value + action.prior, 'GET');
                if (activeRun !== run)
                    return;
                previous = 'GET ' + action.prior + ' · HTTP ' + first.statusCode + '\n' + preview(first.data) + '\n\n';
            }
            const body = requiresBody(action.method) ? JSON.stringify(JSON.parse(payload.value)) : undefined;
            const response = await request(run, url, action.method, body);
            if (activeRun === run)
                result.value = previous + action.method + ' ' + url + '\nHTTP ' + response.statusCode
                    + '\n' + preview(action.method === 'HEAD' ? response.header : response.data);
        }
    }
    catch (reason) {
        if (activeRun === run)
            error.value = readableError(reason);
    }
    finally {
        if (activeRun === run) {
            activeRun = undefined;
            busy.value = false;
        }
    }
}
function chooseTestImage() {
    browser.chooseImage({
        count: 1, sizeType: ['compressed'], sourceType: ['album'],
        success(response) {
            const selectedFile = Array.isArray(response.tempFilePaths) ? response.tempFilePaths[0] ?? '' : response.tempFilePaths;
            if (disposed) {
                if (selectedFile) URL.revokeObjectURL(selectedFile);
                return;
            }
            testFile.value = selectedFile;
            error.value = '';
        },
        fail(reason) { if (!disposed && !/cancel/i.test(readableError(reason)))
            error.value = readableError(reason); },
    });
}
function saveDownload() {
    const filePath = downloaded.value;
    if (!filePath)
        return;
    const link = document.createElement('a');
    link.href = filePath;
    link.download = 'jobs-web-demo.bin';
    document.body.appendChild(link);
    link.click();
    link.remove();
}
const socketState = ref('空闲');
const localAddress = globalThis.location?.protocol === 'http:' ? `ws://${globalThis.location.hostname}:8765/` : '';
const address = ref(localAddress);
const draft = ref('Hello WebSocket');
const lines = ref([]);
let serial = 0;
let socket;
let socketTimer;
const effectiveEndpoint = computed(() => address.value.trim() || localAddress);
const socketNotice = computed(() => {
    try {
        const target = new URL(effectiveEndpoint.value);
        if (['ws:', 'wss:'].includes(target.protocol) && !target.hash && !target.username && !target.password) {
            return secureTransportRequired && target.protocol !== 'wss:' ? '当前 HTTPS 页面需要 wss:// 地址。' : '';
        }
    }
    catch { /* Waiting for a valid WebSocket URL. */ }
    return secureTransportRequired ? '请输入可连接的 wss:// 地址。' : '请输入有效的 ws:// 或 wss:// 地址。';
});
function log(value) {
    serial += 1;
    lines.value = [...lines.value.slice(-79), { id: serial, value: '[' + new Date().toLocaleTimeString() + '] ' + value.slice(0, 1500) }];
}
function closeSocket(next) {
    const active = socket;
    socket = undefined;
    clearTimeout(socketTimer);
    active?.close({ code: 1000, fail: () => { } });
    if (next)
        socketState.value = next;
}
function connectSocket() {
    if (socket || socketNotice.value)
        return;
    const url = effectiveEndpoint.value;
    socketState.value = '连接中';
    log('连接 ' + url);
    try {
        let task;
        let initialFailure;
        task = browser.connectSocket({
            url,
            success() { },
            fail(reason) {
                if (!task) {
                    initialFailure = reason;
                    return;
                }
                if (socket !== task)
                    return;
                closeSocket('连接失败');
                log(readableError(reason));
            },
        });
        socket = task;
        if (initialFailure)
            throw initialFailure;
        socketTimer = setTimeout(() => {
            if (socket !== task)
                return;
            closeSocket('连接失败');
            log('连接超时');
        }, 10_000);
        task.onOpen(() => {
            if (socket !== task)
                return;
            clearTimeout(socketTimer);
            socketState.value = '已连接';
            log('已连接');
        });
        task.onMessage(entry => {
            if (socket !== task)
                return;
            if (typeof entry.data === 'string') log('收到：' + entry.data);
            else log('收到 ' + (entry.data instanceof Blob ? entry.data.size : entry.data.byteLength) + ' 字节二进制数据');
        });
        task.onError(reason => {
            if (socket !== task)
                return;
            closeSocket('连接失败');
            log(readableError(reason));
        });
        task.onClose(event => {
            if (socket !== task)
                return;
            socket = undefined;
            clearTimeout(socketTimer);
            socketState.value = '已断开';
            log('服务端关闭' + (event.code ? ' · ' + event.code : ''));
        });
    }
    catch (reason) {
        closeSocket('连接失败');
        log(readableError(reason));
    }
}
function sendSocket() {
    const active = socket;
    const message = draft.value.trim();
    if (!active || !message || socketState.value !== '已连接')
        return;
    active.send({
        data: message,
        success() { if (socket === active)
            log('已发送：' + message); },
        fail(reason) { if (socket === active)
            log('发送失败：' + readableError(reason)); },
    });
}
watch(() => props.id, () => {
    stopRun(false);
    closeSocket();
    socketState.value = '空闲';
    lines.value = [];
    selected.value = '';
    testFile.value = '';
    downloaded.value = '';
    error.value = '';
    result.value = '';
});
watch(testFile, (_, previous) => {
    if (previous) URL.revokeObjectURL(previous);
});
watch(downloaded, (_, previous) => {
    if (previous) URL.revokeObjectURL(previous);
});
onUnmounted(() => {
    disposed = true;
    stopRun(false);
    closeSocket();
    if (testFile.value) URL.revokeObjectURL(testFile.value);
    if (downloaded.value) URL.revokeObjectURL(downloaded.value);
});
</script>

<template>
  <div class="lab">
    <template v-if="id === 'JobsWebSocketDemoVC'">
      <div class="lab-card field-stack">
        <label class="field-stack"><span class="lab-caption">WebSocket 地址</span>
          <input v-model="address" data-testid="chat-address" :disabled="socketState === '连接中' || socketState === '已连接'" :placeholder="secureTransportRequired ? 'wss://example.com/socket' : 'ws://localhost:8765/'" autocomplete="off" />
        </label>
        <span class="lab-caption">先启动 websocket_chat。如果服务在另一台设备或用了不同端口，填写终端显示的局域网地址。</span>
        <label class="field-stack"><span class="lab-caption">发送内容</span>
          <input v-model="draft" data-testid="chat-draft" :maxlength="2000" enterkeyhint="send" @keydown.enter.prevent="sendSocket" />
        </label>
      </div>
      <span v-if="socketNotice" class="lab-caption lab-error">{{ socketNotice }}</span>
      <div class="lab-row">
        <button data-testid="chat-connect" :disabled="!!socketNotice || socketState === '连接中' || socketState === '已连接'" @click="connectSocket">连接</button>
        <button data-testid="chat-disconnect" class="secondary" :disabled="socketState !== '连接中' && socketState !== '已连接'" @click="closeSocket('已断开'); log('主动断开')">断开</button>
        <button data-testid="chat-send" :disabled="socketState !== '已连接' || !draft.trim()" @click="sendSocket">发送</button>
      </div>
      <div class="lab-card">
        <span class="lab-headline" role="status" data-testid="chat-status">状态 · {{ socketState }}</span>
        <span v-if="!lines.length" class="lab-caption">尚无消息</span>
        <div role="log" data-testid="chat-feed">
          <span v-for="line in lines" :key="line.id" class="lab-output log-line">{{ line.value }}</span>
        </div>
      </div>
    </template>

    <template v-else-if="current">
      <div v-if="actions.length > 1" class="lab-row">
        <button v-for="action in actions" :key="action.id" :class="{ secondary: current.id !== action.id }" :disabled="busy"
          @click="selected = action.id; error = ''; result = ''; downloaded = ''">{{ action.name }}</button>
      </div>
      <div class="lab-card field-stack">
        <span class="lab-headline">{{ current.name }}</span>
        <span class="lab-caption">{{ current.fixture ? '本地模拟' : 'Fetch' }} · {{ current.method === 'UPLOAD' ? 'POST' : current.method === 'DOWNLOAD' ? 'GET' : current.method }}</span>
        <label v-if="!current.fixture" class="field-stack"><span class="lab-caption">回显服务基址</span>
          <input v-model="requestBase" :disabled="busy" type="url" inputmode="url" autocomplete="off" />
        </label>
        <span class="lab-output">{{ current.fixture ? current.path : endpoint(current) }}</span>
        <template v-if="requiresBody(current.method) || (current.fixture && current.method === 'UPLOAD')">
          <span class="lab-caption">请求内容</span>
          <textarea v-model="payload" :maxlength="16000" :disabled="busy" aria-label="请求内容" />
        </template>
        <template v-if="!current.fixture && current.method === 'UPLOAD'">
          <span class="lab-caption">所选图片会发送到上面的回显服务，请使用测试素材。</span>
          <button class="secondary" :disabled="busy" @click="chooseTestImage">{{ testFile ? '重新选择测试图片' : '选择测试图片' }}</button>
          <span v-if="testFile" class="lab-caption">已选择测试图片</span>
        </template>
      </div>
      <span v-if="addressNotice" class="lab-caption lab-error">{{ addressNotice }}</span>
      <div class="lab-row">
        <button :disabled="busy || (!current.fixture && !cleanBase)" @click="execute()">{{ busy ? '执行中…' : current.fixture ? '执行本地模拟' : '开始请求' }}</button>
        <button v-if="busy" class="danger" @click="stopRun()">取消请求</button>
        <button v-else-if="current.fixture" class="secondary" @click="execute(true)">模拟失败</button>
        <button v-if="downloaded" class="secondary" @click="saveDownload">保存下载文件</button>
      </div>
      <div class="lab-card">
        <span class="lab-headline">结果</span>
        <span v-if="error" class="lab-output lab-error">{{ error }}</span>
        <span v-else-if="result" class="lab-output">{{ result }}</span>
        <span v-else class="lab-caption">{{ busy ? '等待响应…' : '尚未执行请求' }}</span>
      </div>
      <span v-if="!current.fixture" class="lab-caption">跨域服务须允许当前网页来源。HTTPS 页面应填写 HTTPS 服务地址。自定义服务需提供页面所示路径。</span>
    </template>
  </div>
</template>

<style src="../../lab.css"></style>
<style scoped>
.field-stack { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.log-line { display: block; margin-top: 7px; }
</style>
