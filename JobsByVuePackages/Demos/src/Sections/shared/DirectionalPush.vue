<script setup>
import { computed, onUnmounted, ref } from 'vue';
import { clamp, eventPoint } from './controlTouch.js';
const props = defineProps({ safe: { type: Boolean, required: true } });
const directions = [
    { key: 'up', title: '上', axis: 'y', sign: -1 },
    { key: 'down', title: '下', axis: 'y', sign: 1 },
    { key: 'left', title: '左', axis: 'x', sign: -1 },
    { key: 'right', title: '右', axis: 'x', sign: 1 },
];
const selection = ref(directions[3]);
const activeDirection = ref();
const coverage = ref(65);
const activeCoverage = ref(100);
const phase = ref('closed');
const entered = ref(false);
const offset = ref(0);
const dragging = ref(false);
const result = ref('');
const compact = computed(() => activeCoverage.value <= 40);
let origin;
let queued;
const optionLabels = ['大树', '小草', '太阳'];
const panelStyle = computed(() => {
    const direction = activeDirection.value;
    if (!direction)
        return {};
    const horizontal = direction.axis === 'x';
    const [edgeX, edgeY] = horizontal ? [direction.sign, 0] : [0, direction.sign];
    const displacement = entered.value ? Math.round(offset.value) + 'px' : '102%';
    return {
        width: horizontal ? activeCoverage.value + '%' : '100%',
        height: horizontal ? '100%' : activeCoverage.value + '%',
        left: edgeX <= 0 ? '0' : 'auto',
        right: edgeX >= 0 ? '0' : 'auto',
        top: edgeY <= 0 ? '0' : 'auto',
        bottom: edgeY >= 0 ? '0' : 'auto',
        transform: 'translate(' + (edgeX ? (edgeX < 0 ? '-' : '') + displacement : '0') + ',' +
            (edgeY ? (edgeY < 0 ? '-' : '') + displacement : '0') + ')',
    };
});
function setCoverage(event) {
    const next = event.detail?.value;
    if (typeof next === 'number')
        coverage.value = clamp(next, 25, 100);
}
function open(direction) {
    if (phase.value !== 'closed')
        return;
    phase.value = 'opening';
    activeDirection.value = direction;
    activeCoverage.value = props.safe ? 100 : coverage.value;
    entered.value = false;
    offset.value = 0;
    queued = setTimeout(() => {
        entered.value = true;
        queued = setTimeout(() => { phase.value = 'open'; }, 260);
    }, 45);
}
function close(item) {
    if (phase.value !== 'open')
        return;
    if (item)
        result.value = '回来了 · ' + item;
    phase.value = 'closing';
    origin = undefined;
    dragging.value = false;
    entered.value = false;
    queued = setTimeout(() => {
        offset.value = 0;
        activeDirection.value = undefined;
        phase.value = 'closed';
    }, 260);
}
function startDrag(event) {
    if (phase.value !== 'open')
        return;
    origin = eventPoint(event);
}
function moveDrag(event) {
    const current = eventPoint(event);
    const direction = activeDirection.value;
    if (!current || !origin || !direction || phase.value !== 'open')
        return;
    const primary = (current[direction.axis] - origin[direction.axis]) * direction.sign;
    const crossAxis = direction.axis === 'x' ? 'y' : 'x';
    const secondary = Math.abs(current[crossAxis] - origin[crossAxis]);
    if (!dragging.value && (primary < 8 || secondary > primary))
        return;
    dragging.value = true;
    offset.value = Math.max(0, primary);
}
function endDrag(cancelled = false) {
    origin = undefined;
    if (!dragging.value)
        return;
    dragging.value = false;
    if (!cancelled && offset.value > 62)
        close();
    else
        offset.value = 0;
}
onUnmounted(() => clearTimeout(queued));
</script>

<template>
  <div class="lab">
    <template v-if="safe">
      <span class="lab-caption">选择进入方向，返回时沿原路退出。连续触发只打开一次。</span>
      <div class="lab-row">
        <button v-for="direction in directions" :key="direction.key" class="secondary" :disabled="phase !== 'closed'"
          @click="open(direction)">从{{ direction.title }}方打开</button>
      </div>
    </template>
    <template v-else>
      <div class="lab-row">
        <button v-for="direction in directions" :key="direction.key" :aria-pressed="selection.key === direction.key"
          :class="{ secondary: selection.key !== direction.key }" @click="selection = direction">{{ direction.title }}</button>
      </div>
      <span class="lab-caption">覆盖比例 {{ coverage }}%</span>
      <BrowserSlider :value="coverage" :min="25" :max="100" :step="1" active-color="#0069d9" @change="setCoverage" @changing="setCoverage" />
      <button :disabled="phase !== 'closed'" @click="open(selection)">Push BView</button>
      <span class="lab-caption">沿进入方向拖动面板，或轻点露出的底层区域返回。</span>
    </template>

    <div class="push-stage">
      <div class="push-base">
        <span class="lab-headline">{{ safe ? '原页面' : 'AView' }}</span>
        <span v-if="result" class="lab-caption" aria-live="polite">{{ result }}</span>
      </div>
      <div v-if="activeDirection" class="push-scrim" :class="{ visible: entered }" @click="close()" />
      <div v-if="activeDirection" class="push-panel" :class="{ dragging, compact }" :style="panelStyle"
        @touchstart="startDrag" @touchmove.stop.prevent="moveDrag" @touchend="endDrag()" @touchcancel="endDrag(true)"
        @mousedown="startDrag" @mousemove="moveDrag" @mouseup="endDrag()" @mouseleave="endDrag(true)">
        <span v-if="!compact" class="lab-headline">{{ safe ? '从' + activeDirection.title + '方进入' : 'BView' }}</span>
        <div v-if="safe" class="lab-row options">
          <button v-for="item in optionLabels" :key="item" class="secondary" @click="close(item)">{{ item }}</button>
        </div>
        <button @click="close()">{{ compact ? '返回' : '原路返回' }}</button>
      </div>
    </div>
  </div>
</template>

<style src="../../lab.css"></style>
<style scoped>
.push-stage { position: relative; isolation: isolate; overflow: hidden; min-height: 270px; border: 1px solid var(--border); border-radius: 15px; background: var(--surface); }
.push-base { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.push-scrim { position: absolute; inset: 0; background: var(--overlay, #0007); opacity: 0; transition: opacity .25s; }
.push-scrim.visible { opacity: 1; }
.push-panel { position: absolute; z-index: 1; display: flex; flex-direction: column; justify-content: center; gap: 9px; box-sizing: border-box; padding: 12px; border-radius: 14px; border: 1px solid var(--border); background: var(--raised, var(--bg)); overflow: hidden; touch-action: none; transition: transform .24s cubic-bezier(.2,.73,.25,1); }
.push-panel.dragging { transition: none; }
.push-panel.compact { padding: 5px; }
.push-panel .lab-headline { margin: 0; text-align: center; }
.push-panel .options button { flex-basis: 64px; }
.push-panel button { max-width: 100%; }
@media (prefers-reduced-motion: reduce) { .push-scrim, .push-panel { transition-duration: .01s; } }
</style>
