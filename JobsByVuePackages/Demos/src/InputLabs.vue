<script setup>
import { browser } from '@jobs-vue/shell/browser';
import { computed, getCurrentInstance, onMounted, onUnmounted, ref } from 'vue';
const props = defineProps({ id: { type: String, required: true } });
const instance = getCurrentInstance();
const padWidth = ref(320);
const padHeight = 240;
const strokes = ref([]);
const feedback = ref('');
const search = ref('');
const history = ref([]);
const topics = ['手势解锁', '倒计时按钮', 'JobsNetworking', '数据库', '白天与黑夜', 'JobsSwiftTimer', '系统剪贴板'];
const results = computed(() => {
    const key = search.value.trim().toLocaleLowerCase();
    return key ? topics.filter(topic => topic.toLocaleLowerCase().includes(key)) : [];
});
let current;
let box;
let repaint;
function locate() {
    if (!instance?.proxy)
        return;
    browser.createSelectorQuery().in(instance.proxy).select('#jobs-uni-paper').boundingClientRect(result => {
        if (!result || Array.isArray(result))
            return;
        const { left, top, width } = result;
        if (left === undefined || top === undefined)
            return;
        box = { left, top };
        if (width && width !== padWidth.value) {
            padWidth.value = width;
            cancelAnimationFrame(repaint);
            repaint = requestAnimationFrame(paint);
        }
    }).exec();
}
function point(event) {
    if (!box)
        return undefined;
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    return { x: Math.max(0, Math.min(1, x / padWidth.value)), y: Math.max(0, Math.min(1, y / padHeight)) };
}
function paint() {
    if (!instance?.proxy)
        return;
    const canvas = browser.createCanvasContext('jobs-uni-paper', instance.proxy);
    if (!canvas) return;
    canvas.clearRect(0, 0, padWidth.value, padHeight);
    canvas.setStrokeStyle('#145DAF');
    canvas.setLineWidth(3);
    canvas.setLineCap('round');
    canvas.setLineJoin('round');
    for (const stroke of strokes.value) {
        const head = stroke[0];
        if (!head)
            continue;
        canvas.beginPath();
        canvas.moveTo(head.x * padWidth.value, head.y * padHeight);
        if (stroke.length === 1)
            canvas.lineTo(head.x * padWidth.value + 0.25, head.y * padHeight);
        for (let index = 1; index < stroke.length; index++) {
            const item = stroke[index];
            if (!item)
                continue;
            canvas.lineTo(item.x * padWidth.value, item.y * padHeight);
        }
        canvas.stroke();
    }
    canvas.draw();
}
function begin(event) {
    if (event.button !== 0 || !event.isPrimary) return;
    locate();
    const head = point(event);
    if (!head)
        return;
    strokes.value.push([head]);
    current = strokes.value[strokes.value.length - 1];
    feedback.value = '';
    event.currentTarget.setPointerCapture(event.pointerId);
    paint();
}
function move(event) {
    const item = point(event);
    if (!current || !item)
        return;
    current.push(item);
    paint();
}
function end() {
    current = undefined;
}
function save() {
    browser.setStorageSync('jobs.vue.handwriting', strokes.value);
    feedback.value = '笔迹已保存，重新进入后可以复看。';
}
function clear() {
    strokes.value = [];
    current = undefined;
    feedback.value = '';
    paint();
}
function addHistory(value = search.value) {
    const key = value.trim();
    if (!key)
        return;
    search.value = key;
    history.value = [key, ...history.value.filter(item => item !== key)].slice(0, 20);
    browser.setStorageSync('jobs.vue.search-demo-history', history.value);
}
function removeHistory(key) {
    history.value = history.value.filter(item => item !== key);
    browser.setStorageSync('jobs.vue.search-demo-history', history.value);
}
function clearHistory() {
    history.value = [];
    browser.removeStorageSync('jobs.vue.search-demo-history');
}
onMounted(() => {
    if (props.id === 'JobsHandwritingDemoVC') {
        const saved = browser.getStorageSync('jobs.vue.handwriting');
        if (Array.isArray(saved))
            strokes.value = saved;
        locate();
        paint();
        return;
    }
    const saved = browser.getStorageSync('jobs.vue.search-demo-history');
    if (Array.isArray(saved))
        history.value = saved.filter(item => typeof item === 'string');
});
onUnmounted(() => cancelAnimationFrame(repaint));
</script>

<template>
  <div class="lab">
    <template v-if="id === 'JobsHandwritingDemoVC'">
      <canvas id="jobs-uni-paper" class="drawing-paper" :style="{ height: padHeight + 'px' }"
        @pointerdown.stop.prevent="begin" @pointermove.stop.prevent="move" @pointerup="end" @pointercancel="end" @lostpointercapture="end" />
      <div class="lab-row">
        <button :disabled="!strokes.length" @click="save">保存笔迹</button>
        <button class="secondary" :disabled="!strokes.length" @click="clear">清空画布</button>
      </div>
    </template>
    <template v-else>
      <input v-model="search" placeholder="输入关键词搜索" confirm-type="search" @keydown.enter.prevent="addHistory()" />
      <div class="lab-row">
        <button @click="addHistory()">搜索</button>
        <button class="secondary" @click="search = ''">清空输入</button>
      </div>
      <div v-if="search.trim()" class="lab-card">
        <span v-if="!results.length" class="lab-caption">没有搜索结果</span>
        <div v-for="item in results" :key="item" class="search-row" @click="addHistory()">{{ item }}</div>
      </div>
      <div v-else class="lab-card">
        <div class="lab-row"><span>搜索历史</span><button class="secondary" @click="clearHistory">清空历史</button></div>
        <div v-for="item in history" :key="item" class="search-row">
          <span class="keyword" @click="addHistory(item)">{{ item }}</span>
          <button class="danger" @click="removeHistory(item)">删除</button>
        </div>
        <span v-if="!history.length" class="lab-caption">暂无记录</span>
      </div>
    </template>
    <span v-if="feedback" class="lab-caption">{{ feedback }}</span>
  </div>
</template>

<style src="./lab.css"></style>
<style scoped>
.drawing-paper { width: 100%; background: #e8f1ff; border: 1px solid var(--border, #dadde4); border-radius: 12px; touch-action: none; }
.search-row { padding: 8px 0; display: flex; gap: 10px; align-items: center; border-bottom: 1px solid var(--border, #dadde4); }
.keyword { flex: 1; }
</style>
