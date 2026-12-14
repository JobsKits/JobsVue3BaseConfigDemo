<script setup>
import { browser } from '@jobs-vue/shell/browser';
import { computed, getCurrentInstance, onMounted, onUnmounted, ref } from 'vue';
import likeTone from '../../more-assets/like.wav';
import { clamp, containsPoint, eventPoint } from './controlTouch.js';
const props = defineProps({ id: { type: String, required: true } });
const instance = getCurrentInstance();
let pressTimer;
let bubbleTick;
const flights = new Set();
const bubbles = ref([]);
const liked = ref(false);
const holding = ref(false);
let sound;
let soundPlayed = false;
let nextBubble = 0;
let lastLongRelease = 0;
function sendBubble() {
    const id = ++nextBubble;
    bubbles.value.push({ id, drift: Math.round((Math.random() - .5) * 134) });
    const timeout = setTimeout(() => {
        flights.delete(timeout);
        bubbles.value = bubbles.value.filter(item => item.id !== id);
    }, 950);
    flights.add(timeout);
}
function startLike() {
    if (pressTimer || holding.value)
        return;
    pressTimer = setTimeout(() => {
        pressTimer = undefined;
        holding.value = true;
        liked.value = true;
        soundPlayed = false;
        sendBubble();
        browser.vibrateShort?.({ type: 'medium', fail: () => { } });
        sound?.play();
        bubbleTick = setInterval(sendBubble, 160);
    }, 390);
}
function finishLike(allowSound = true) {
    clearTimeout(pressTimer);
    clearInterval(bubbleTick);
    pressTimer = undefined;
    bubbleTick = undefined;
    if (holding.value) {
        lastLongRelease = Date.now();
        if (allowSound && !soundPlayed)
            sound?.play();
    }
    holding.value = false;
}
function toggleLike() {
    if (!holding.value && Date.now() - lastLongRelease > 220)
        liked.value = !liked.value;
}
const sphereRadius = .39;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));
const sphereTags = Array.from({ length: 20 }, (_, index) => {
    const y = 1 - (index + .5) * 2 / 20;
    const radius = Math.sqrt(1 - y * y);
    return { id: index + 1, x: Math.cos(index * goldenAngle) * radius, y, z: Math.sin(index * goldenAngle) * radius };
});
const yaw = ref(.3);
const pitch = ref(-.15);
const autoRotate = ref(true);
const selectedTag = ref(0);
let spin;
let sphereOrigin;
let lastSpherePoint;
let sphereMoved = false;
let lastSphereDrag = 0;
const sphereItems = computed(() => {
    const cy = Math.cos(yaw.value);
    const sy = Math.sin(yaw.value);
    const cp = Math.cos(pitch.value);
    const sp = Math.sin(pitch.value);
    return sphereTags.map(tag => {
        const x = tag.x * cy - tag.z * sy;
        const rotatedZ = tag.x * sy + tag.z * cy;
        const y = tag.y * cp - rotatedZ * sp;
        const z = tag.y * sp + rotatedZ * cp;
        return {
            id: tag.id,
            style: {
                left: ((.5 + x * sphereRadius) * 100).toFixed(2) + '%',
                top: ((.5 + y * sphereRadius) * 100).toFixed(2) + '%',
                opacity: (.48 + (z + 1) * .26).toFixed(2),
                zIndex: Math.round((z + 1) * 20),
                transform: 'translate(-50%, -50%) scale(' + (.73 + (z + 1) * .22).toFixed(2) + ')',
            },
        };
    });
});
function startSphere(event) {
    const point = eventPoint(event);
    if (!point)
        return;
    sphereOrigin = point;
    lastSpherePoint = point;
    sphereMoved = false;
}
function moveSphere(event) {
    const point = eventPoint(event);
    if (!point || !sphereOrigin || !lastSpherePoint)
        return;
    if (!sphereMoved && Math.hypot(point.x - sphereOrigin.x, point.y - sphereOrigin.y) < 5)
        return;
    sphereMoved = true;
    yaw.value += (point.x - lastSpherePoint.x) / 125;
    pitch.value += (point.y - lastSpherePoint.y) / 125;
    lastSpherePoint = point;
}
function finishSphere() {
    if (sphereMoved)
        lastSphereDrag = Date.now();
    sphereOrigin = undefined;
    lastSpherePoint = undefined;
    sphereMoved = false;
}
function chooseTag(id) {
    if (Date.now() - lastSphereDrag < 220)
        return;
    selectedTag.value = id;
    autoRotate.value = false;
}
const irregularPaths = [
    [{ x: 30, y: 0 }, { x: 100, y: 0 }, { x: 76, y: 100 }, { x: 0, y: 100 }],
    [{ x: 50, y: 0 }, { x: 100, y: 50 }, { x: 50, y: 100 }, { x: 0, y: 50 }],
    [{ x: 50, y: 0 }, { x: 64, y: 34 }, { x: 99, y: 36 }, { x: 72, y: 60 }, { x: 82, y: 100 }, { x: 50, y: 78 }, { x: 18, y: 100 }, { x: 28, y: 60 }, { x: 1, y: 36 }, { x: 36, y: 34 }],
];
const shapeNames = ['斜四边形', '菱形', '五角星'];
const shapeStyles = irregularPaths.map(path => 'polygon(' + path.map(({ x, y }) => x + '% ' + y + '%').join(',') + ')');
const shapeIndex = ref(0);
const hits = ref(0);
const shapeResult = ref('');
let touchTarget;
function selectShape(index) {
    shapeIndex.value = index;
    hits.value = 0;
    shapeResult.value = '';
}
function recordShapeHit() {
    hits.value += 1;
    shapeResult.value = '命中 · ' + hits.value + ' 次';
}
function testShape(event) {
    const point = touchTarget ?? eventPoint(event);
    touchTarget = undefined;
    const path = irregularPaths[shapeIndex.value];
    if (!point || !path || !instance?.proxy)
        return;
    browser.createSelectorQuery().in(instance.proxy).select('.hit-stage').boundingClientRect(result => {
        if (!result || Array.isArray(result) || !result.width || !result.height || result.left === undefined || result.top === undefined)
            return;
        const local = { x: 100 * (point.x - result.left) / result.width, y: 100 * (point.y - result.top) / result.height };
        if (containsPoint(path, local))
            recordShapeHit();
        else
            shapeResult.value = '未命中';
    }).exec();
}
const dockingRange = 158;
const dockOffset = ref(dockingRange);
const docking = ref(false);
const dockFeedback = ref('已吸附到底部');
let dockAnchor = 0;
let dockStartY;
let dockMovement = 0;
function snapDock(top) {
    docking.value = false;
    dockOffset.value = top ? 0 : dockingRange;
    dockFeedback.value = top ? '已吸附到顶部' : '已吸附到底部';
    dockStartY = undefined;
}
function startDock(event) {
    const y = eventPoint(event)?.y;
    if (y === undefined)
        return;
    dockStartY = y;
    dockAnchor = dockOffset.value;
    dockMovement = 0;
    docking.value = true;
}
function moveDock(event) {
    const y = eventPoint(event)?.y;
    if (y === undefined || dockStartY === undefined)
        return;
    dockMovement = y - dockStartY;
    dockOffset.value = clamp(dockAnchor + dockMovement, 0, dockingRange);
}
function finishDock(cancelled = false) {
    if (dockStartY === undefined)
        return;
    snapDock(!cancelled && Math.abs(dockMovement) > 12 ? dockMovement < 0 : dockOffset.value < dockingRange / 2);
}
onMounted(() => {
    if (props.id === 'SphereDemoVC') {
        autoRotate.value = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        spin = setInterval(() => {
            if (autoRotate.value && !sphereOrigin)
                yaw.value += .012;
        }, 40);
    }
    if (props.id === 'JobsLongPressLikeDemoVC' && typeof browser.createInnerAudioContext === 'function') {
        sound = browser.createInnerAudioContext();
        sound.src = likeTone;
        sound.onPlay(() => { soundPlayed = true; });
    }
});
onUnmounted(() => {
    finishLike(false);
    clearInterval(spin);
    for (const timeout of flights)
        clearTimeout(timeout);
    sound?.destroy();
});
</script>

<template>
  <div class="lab">
    <template v-if="id === 'JobsLongPressLikeDemoVC'">
      <span class="lab-caption">轻点切换点赞状态，长按持续冒泡。</span>
      <div class="lab-card like-stage">
        <span v-for="bubble in bubbles" :key="bubble.id" class="like-bubble" :style="{ '--drift': bubble.drift + 'px' }" aria-hidden="true">♥</span>
        <button class="like-button" :class="{ liked, holding }" :aria-pressed="liked" :aria-label="liked ? '取消点赞' : '点赞'"
          @click="toggleLike" @touchstart="startLike" @touchend="finishLike()" @touchcancel="finishLike(false)"
          @mousedown="startLike" @mouseup="finishLike()" @mouseleave="finishLike(false)">{{ liked ? '♥' : '♡' }}</button>
      </div>
      <span class="lab-caption" aria-live="polite">{{ liked ? '已点赞' : '未点赞' }}</span>
    </template>

    <template v-else-if="id === 'SphereDemoVC'">
      <span class="lab-caption">拖动球面旋转，点选标签查看编号。</span>
      <div class="sphere-stage" @touchstart="startSphere" @touchmove.stop.prevent="moveSphere" @touchend="finishSphere"
        @touchcancel="finishSphere" @mousedown="startSphere" @mousemove="moveSphere" @mouseup="finishSphere" @mouseleave="finishSphere">
        <button v-for="tag in sphereItems" :key="tag.id" class="sphere-tag" :class="{ selected: selectedTag === tag.id }"
          :style="tag.style" :aria-label="'标签 ' + tag.id" @click="chooseTag(tag.id)">{{ tag.id }}</button>
      </div>
      <div class="lab-row">
        <button class="secondary" @click="autoRotate = !autoRotate">{{ autoRotate ? '暂停旋转' : '继续旋转' }}</button>
      </div>
      <span v-if="selectedTag" class="lab-caption" aria-live="polite">已选标签 {{ selectedTag }}</span>
    </template>

    <template v-else-if="id === 'IrregularButtonDemoVC'">
      <div class="lab-row">
        <button v-for="(name, index) in shapeNames" :key="name" :class="{ secondary: shapeIndex !== index }"
          :aria-pressed="shapeIndex === index" @click="selectShape(index)">{{ name }}</button>
      </div>
      <span class="lab-caption">点按色块检测命中，空白角不触发按钮。</span>
      <div class="hit-stage" role="button" tabindex="0" :aria-label="shapeNames[shapeIndex]"
        @keydown.enter.prevent="recordShapeHit" @keydown.space.prevent="recordShapeHit"
        @click="testShape" @touchend="touchTarget = eventPoint($event)" @touchstart="touchTarget = undefined">
        <div class="hit-shape" :style="{ clipPath: shapeStyles[shapeIndex] }" />
      </div>
      <span v-if="shapeResult" class="lab-caption" aria-live="polite">{{ shapeResult }}</span>
    </template>

    <template v-else>
      <span class="lab-caption">向上或向下拖动绿色面板，松手后吸附到对应的边界。</span>
      <div class="lab-card">
        <span class="lab-caption">最高点</span>
        <div class="dock-stage">
          <div class="dock-panel" :class="{ dragging: docking }" :style="{ transform: 'translateY(' + dockOffset + 'px)' }"
            @touchstart="startDock" @touchmove.stop.prevent="moveDock" @touchend="finishDock()" @touchcancel="finishDock(true)"
            @mousedown="startDock" @mousemove="moveDock" @mouseup="finishDock()" @mouseleave="finishDock(true)">按住并上下拖动</div>
        </div>
        <span class="lab-caption">最低点</span>
      </div>
      <div class="lab-row">
        <button class="secondary" @click="snapDock(true)">吸附顶部</button>
        <button class="secondary" @click="snapDock(false)">吸附底部</button>
      </div>
      <span class="lab-caption" aria-live="polite">{{ dockFeedback }}</span>
    </template>
  </div>
</template>

<style src="../../lab.css"></style>
<style scoped>
.like-stage { position: relative; display: flex; min-height: 238px; align-items: flex-end; justify-content: center; overflow: hidden; box-sizing: border-box; }
.lab .like-button { z-index: 1; width: 64px; height: 64px; border-radius: 32px; font-size: 36px; background: var(--bg); color: var(--text); border: 1px solid var(--border); transition: transform .14s; }
.lab .like-button.liked { color: var(--danger); }
.lab .like-button.holding { transform: scale(1.09); }
.like-bubble { position: absolute; left: 50%; bottom: 40px; color: var(--danger); font-size: 25px; pointer-events: none; animation: rise .92s forwards ease-out; }
@keyframes rise {
  from { transform: translate(-50%, 0) scale(.75); opacity: 1; }
  to { transform: translate(calc(-50% + var(--drift)), -163px) scale(1.13); opacity: 0; }
}
.sphere-stage { position: relative; width: 100%; max-width: 297px; height: 285px; align-self: center; border: 1px solid var(--border); border-radius: 50%; background: radial-gradient(circle at 40% 30%, var(--raised), var(--surface)); touch-action: none; }
.lab .sphere-tag { position: absolute; width: 39px; height: 35px; min-height: 35px; padding: 4px; border-radius: 15px; background: var(--accent); color: var(--accent-text); touch-action: none; }
.lab .sphere-tag.selected { background: var(--danger); color: var(--bg); }
.hit-stage { position: relative; width: 190px; height: 154px; align-self: center; cursor: pointer; background: var(--surface); }
.hit-shape { position: absolute; inset: 0; background: var(--accent); pointer-events: none; }
.dock-stage { height: 222px; overflow: hidden; }
.dock-panel { display: flex; height: 64px; justify-content: center; align-items: center; border-radius: 12px; background: var(--success, #126834); color: var(--bg); font-weight: 650; transition: transform .28s cubic-bezier(.2,.75,.3,1); touch-action: none; cursor: ns-resize; }
.dock-panel.dragging { transition: none; }
@media (prefers-reduced-motion: reduce) {
  .like-bubble { animation-name: fade; }
  .like-button, .dock-panel { transition: none; }
}
@keyframes fade { from { opacity: 1; } to { opacity: 0; } }
</style>
