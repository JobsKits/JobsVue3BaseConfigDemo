<script setup>
import { burstTag, formatTime, heartbeatTag } from './timing.js';
import { browser } from '@jobs-vue/shell/browser';
import { computed, getCurrentInstance, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import { bt } from './business.js';
import { useTaskSchedule } from './timing.js';
const props = defineProps({ id: { type: String, required: true } });
const { heartbeat, heartbeatCount, heartbeatNext, burst, burstCount, burstNext, observing, log, changeHeartbeat, fireHeartbeat, triggerAsync, startBurst, resetBurst, toggleObserving, } = useTaskSchedule();
const burstActive = computed(() => burst.value === '等待' || burst.value === '运行');
const intervalOptions = [500, 1000, 1000, 2000];
const wisdomOpen = ref(false);
const wisdom = [
    ['一对一的逻辑关系', '每行的稳定 ID 对应独立的截止时间与刷新节奏。'],
    ['TimerMgr 才是物理托管者', '刷新由页面统一调度，避免每个可见控件各自维护运行时定时器。'],
    ['绝对时间才是真值', '剩余时间由截止时间减去当前时间计算。'],
    ['复用必须先解绑旧关系', '列表行按稳定 ID 渲染，刷新数据写回对应的行。'],
    ['精准取消', '页面离开时取消本页的刷新任务。'],
    ['生命周期按 Scope 治理', '页面返回时按当前时间重算剩余秒数。'],
    ['Model 先变，UI 后刷新', '显示读取当前模型中的剩余秒数。'],
];
const rows = reactive(Array.from({ length: props.id === 'JobsMultiTimerTableDemoVC' ? 60 : 0 }, (_, index) => {
    const now = Date.now();
    const duration = 8 + Math.floor(Math.random() * 293);
    return {
        id: index,
        duration,
        deadline: now + duration * 1000,
        interval: intervalOptions[index % intervalOptions.length] ?? 1000,
        nextRefresh: now,
        remaining: duration,
    };
}));
let rowTimer;
function refreshRows() {
    const now = Date.now();
    let active = false;
    for (const row of rows) {
        if (!row.remaining)
            continue;
        if (now >= row.nextRefresh || now >= row.deadline) {
            row.remaining = Math.max(0, Math.ceil((row.deadline - now) / 1000));
            row.nextRefresh = now + row.interval;
        }
        active ||= row.remaining > 0;
    }
    if (!active && rowTimer !== undefined) {
        clearInterval(rowTimer);
        rowTimer = undefined;
    }
}
function countdown(seconds) {
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}
const prizes = [
    { label: '一等奖', icon: '◎', color: '#f6be56', corner: [1, 0], labelCenter: [78, 50] },
    { label: '二等奖', icon: '＋', color: '#f7a8a8', corner: [1, 1], labelCenter: [50, 78] },
    { label: '三等奖', icon: '✦', color: '#b0e2de', corner: [0, 1], labelCenter: [22, 50] },
    { label: '谢谢参与', icon: '♥', color: '#b9c9ff', corner: [0, 0], labelCenter: [50, 22] },
];
const angle = ref(0);
const spinning = ref(false);
const wheelStatus = ref('');
const wheelCenter = { x: 0, y: 0, ready: false };
let wheelTimer;
let wheelGesture;
let wheelHeld = false;
let suppressWheelTap = 0;
const instance = getCurrentInstance();
function measureWheel() {
    browser.createSelectorQuery().in(instance?.proxy).select('#jobs-uni-draw-wheel').boundingClientRect(result => {
        if (!result || Array.isArray(result))
            return;
        const { left, top, width, height } = result;
        if (left === undefined || top === undefined || width === undefined || height === undefined)
            return;
        wheelCenter.x = left + width / 2;
        wheelCenter.y = top + height / 2;
        wheelCenter.ready = true;
    }).exec();
}
function wheelPrize() {
    const degrees = ((-angle.value % 360) + 360) % 360;
    const prize = prizes[Math.floor((degrees + 45) / 90) % prizes.length];
    if (prize)
        wheelStatus.value = `${bt('本次结果')} · ${bt(prize.label)}`;
}
function stopWheel(report = true) {
    if (wheelTimer !== undefined)
        clearTimeout(wheelTimer);
    wheelTimer = undefined;
    const wasSpinning = spinning.value;
    spinning.value = false;
    if (report && wasSpinning)
        wheelPrize();
}
function spinWheel(delta, duration = 3000) {
    stopWheel(false);
    spinning.value = true;
    wheelStatus.value = bt('转动中');
    const start = Date.now();
    const from = angle.value % 360;
    function frame() {
        const progress = Math.min(1, (Date.now() - start) / duration);
        angle.value = from + delta * (1 - (1 - progress) ** 3);
        if (progress < 1)
            wheelTimer = setTimeout(frame, 20);
        else
            stopWheel();
    }
    frame();
}
function drawWheel() {
    if (Date.now() < suppressWheelTap || spinning.value)
        return;
    spinWheel(1440 + 360 * Math.random());
}
function wheelTouchAngle(event) {
    const touch = event.touches?.[0];
    if (!touch || !wheelCenter.ready)
        return undefined;
    return Math.atan2(touch.clientY - wheelCenter.y, touch.clientX - wheelCenter.x) * 180 / Math.PI;
}
function wheelTouchStart(event) {
    wheelHeld = false;
    const start = wheelTouchAngle(event);
    if (start !== undefined)
        wheelGesture = { start, updated: Date.now(), velocity: 0, moved: false };
}
function wheelTouchMove(event) {
    const next = wheelTouchAngle(event);
    if (next === undefined || !wheelGesture)
        return;
    const delta = (next - wheelGesture.start + 540) % 360 - 180;
    if (!wheelGesture.moved && Math.abs(delta) < 5)
        return;
    if (!wheelGesture.moved)
        stopWheel(false);
    const now = Date.now();
    angle.value += delta;
    wheelGesture.velocity = delta / Math.max(1, now - wheelGesture.updated);
    wheelGesture.updated = now;
    wheelGesture.start = next;
    wheelGesture.moved = true;
}
function wheelTouchEnd() {
    const previous = wheelGesture;
    wheelGesture = undefined;
    if (wheelHeld) {
        wheelHeld = false;
        suppressWheelTap = Date.now() + 300;
    }
    if (!previous?.moved)
        return;
    suppressWheelTap = Date.now() + 300;
    const velocity = Date.now() - previous.updated < 160 ? previous.velocity : 0;
    if (Math.abs(velocity) > .1)
        spinWheel(Math.min(1200, Math.max(-1200, velocity * 400)), 1300);
    else
        wheelPrize();
}
function choosePrize(label, held = false) {
    if (Date.now() < suppressWheelTap || spinning.value)
        return;
    wheelStatus.value = `${bt(held ? '长按开始' : '短按扇形')} · ${bt(label)}`;
    if (held)
        wheelHeld = true;
}
const raining = ref(false);
const caught = ref(0);
const packets = ref([]);
let packetId = 0;
let rainTimer;
function updateRain() {
    const now = Date.now();
    packets.value = packets.value.filter(packet => packet.deadline > now);
    if (raining.value && packets.value.length < 80) {
        const duration = 5500 + Math.random() * 2500;
        packets.value.push({
            id: ++packetId,
            position: 2 + Math.random() * 83,
            duration,
            deadline: now + duration,
            tilt: Math.round(-20 + Math.random() * 40),
        });
    }
    if (!raining.value && !packets.value.length && rainTimer !== undefined) {
        clearInterval(rainTimer);
        rainTimer = undefined;
    }
}
function toggleRain() {
    raining.value = !raining.value;
    if (raining.value && rainTimer === undefined)
        rainTimer = setInterval(updateRain, 200);
    updateRain();
}
function catchPacket(id) {
    const packet = packets.value.find(item => item.id === id);
    if (!packet || packet.deadline <= Date.now())
        return;
    caught.value += 1;
    packets.value = packets.value.filter(item => item.id !== id);
}
onMounted(() => {
    if (rows.length)
        rowTimer = setInterval(refreshRows, 100);
    if (props.id === 'LuckyWheelDemoVC')
        void nextTick(measureWheel);
});
onUnmounted(() => {
    if (rowTimer !== undefined)
        clearInterval(rowTimer);
    if (rainTimer !== undefined)
        clearInterval(rainTimer);
    stopWheel(false);
});
</script>

<template>
  <div v-if="id === 'TaskCenterComponentDemoVC'" class="lab timing-lab">
    <div class="lab-card timing-card">
      <span class="lab-headline">{{ bt('演示一：心跳任务') }}</span>
      <span>{{ bt('累计执行') }} {{ heartbeatCount }} · {{ bt(heartbeat) }}</span>
      <span class="lab-caption">{{ heartbeatTag }} · {{ formatTime(heartbeatNext) }}</span>
      <div class="lab-row timing-actions">
        <button :disabled="heartbeat !== '暂停'" @click="changeHeartbeat('运行')">{{ bt('开始') }}</button>
        <button class="secondary" :disabled="heartbeat !== '运行'" @click="changeHeartbeat('暂停')">{{ bt('暂停') }}</button>
        <button class="secondary" :disabled="heartbeat === '已移除'" @click="fireHeartbeat">{{ bt('立即执行') }}</button>
        <button class="secondary" :disabled="heartbeat === '已移除'" @click="triggerAsync">{{ bt('异步触发') }}</button>
        <button class="secondary" @click="changeHeartbeat('暂停', true)">{{ bt('重建') }}</button>
        <button class="danger" :disabled="heartbeat === '已移除'" @click="changeHeartbeat('已移除')">{{ bt('移除') }}</button>
      </div>
    </div>
    <div class="lab-card timing-card">
      <span class="lab-headline">{{ bt('演示二：有限计划任务') }}</span>
      <span>{{ bt(burst) }} · {{ bt('剩余次数') }} {{ 3 - burstCount }} / 3</span>
      <span class="lab-caption">{{ burstTag }} · {{ formatTime(burstNext) }}</span>
      <div class="lab-row timing-actions">
        <button :disabled="burstActive" @click="startBurst">{{ bt('启动') }}</button>
        <button class="secondary" :disabled="!burstActive" @click="resetBurst('已终止')">{{ bt('终止') }}</button>
        <button class="secondary" @click="resetBurst('尚未创建')">{{ bt('重建') }}</button>
      </div>
    </div>
    <div class="lab-card timing-card">
      <span class="lab-headline">{{ bt('演示三：观察流') }}</span>
      <div class="lab-row">
        <button @click="toggleObserving">{{ bt(observing ? '停止观察' : '开启观察') }}</button>
        <button class="secondary" @click="log = []">{{ bt('清空日志') }}</button>
      </div>
      <span v-if="!log.length" class="lab-caption timing-actions">{{ bt('暂无日志') }}</span>
      <div v-else class="timing-log timing-actions">
        <span v-for="(message, index) in log" :key="index" class="lab-caption">{{ message }}</span>
      </div>
    </div>
  </div>
  <div v-else-if="id === 'JobsMultiTimerTableDemoVC'" class="lab timing-lab">
    <button class="secondary" @click="wisdomOpen = true">{{ bt('查看设计智慧') }}</button>
    <div class="timing-list">
      <div v-for="row in rows" :key="row.id" class="timing-row">
        <div>
          <span class="timing-row-label">Row #{{ row.id }}</span>
          <span class="lab-caption">tick {{ row.interval / 1000 }}s · {{ bt('初始') }} {{ row.duration }}s</span>
        </div>
        <span class="timing-countdown" :class="{ elapsed: !row.remaining }">{{ countdown(row.remaining) }}</span>
      </div>
    </div>
    <div v-if="wisdomOpen" class="timing-scrim" @click="wisdomOpen = false">
      <div class="lab-card timing-dialog" @click.stop>
        <span class="lab-headline">{{ bt('时时彩 Demo 的设计智慧') }}</span>
        <div class="timing-guidance">
          <div v-for="[title, detail] in wisdom" :key="title" class="timing-tip">
            <span>{{ bt(title) }}</span>
            <span class="lab-caption">{{ bt(detail) }}</span>
          </div>
        </div>
        <button class="secondary" @click="wisdomOpen = false">{{ bt('关闭') }}</button>
      </div>
    </div>
  </div>
  <div v-else-if="id === 'LuckyWheelDemoVC'" class="lab timing-wheel-lab">
    <div class="timing-wheel-shell">
      <div id="jobs-uni-draw-wheel" class="timing-wheel" @touchstart="wheelTouchStart" @touchmove.stop.prevent="wheelTouchMove" @touchend="wheelTouchEnd" @touchcancel="wheelTouchEnd">
        <div class="timing-wheel-disc" :style="{ transform: `rotate(${angle}deg)` }">
          <div class="timing-wheel-quadrants">
            <div v-for="prize in prizes" :key="prize.label" class="timing-wheel-quadrant" :style="{ backgroundColor: prize.color, left: `${(prize.corner[0] ?? 0) * 50}%`, top: `${(prize.corner[1] ?? 0) * 50}%` }" @click="choosePrize(prize.label)" v-longpress="() => { choosePrize(prize.label, true) }" />
          </div>
          <div v-for="prize in prizes" :key="prize.label" class="timing-prize" :style="{ left: `${prize.labelCenter[0]}%`, top: `${prize.labelCenter[1]}%` }" @click="choosePrize(prize.label)" v-longpress="() => { choosePrize(prize.label, true) }">
            <span class="timing-prize-icon">{{ prize.icon }}</span>
            <span>{{ bt(prize.label) }}</span>
          </div>
        </div>
        <button class="timing-wheel-draw" :disabled="spinning" @click="drawWheel" v-longpress="() => { choosePrize('抽奖', true) }">{{ bt('抽奖') }}</button>
      </div>
      <div class="timing-pointer" />
    </div>
    <span v-if="wheelStatus" class="timing-result">{{ wheelStatus }}</span>
    <button class="secondary timing-stop" :disabled="!spinning" @click="stopWheel()">{{ bt('停止转动') }}</button>
  </div>
  <div v-else-if="id === 'RedPacketRainDemoVC'" class="lab timing-rain-lab">
    <div class="timing-rain-field">
      <span class="timing-rain-count">{{ bt('已抢到') }} {{ caught }} {{ bt('个') }}</span>
      <button v-for="packet in packets" :key="packet.id" class="timing-packet" :style="{ left: `${packet.position}%`, animationDuration: `${packet.duration}ms` }" :aria-label="bt('红包')" @click="catchPacket(packet.id)">
        <span class="timing-packet-shape" :style="{ transform: `rotate(${packet.tilt}deg)` }"><span class="timing-packet-seal">福</span></span>
      </button>
    </div>
    <button class="timing-rain-toggle" :class="{ danger: raining }" @click="toggleRain">{{ bt(raining ? '停止红包雨' : '开始红包雨') }}</button>
  </div>
</template>

<style src="../../lab.css"></style>
<style src="JobsByVuePackages/Demos/src/Sections/shared/timing.css" scoped></style>
