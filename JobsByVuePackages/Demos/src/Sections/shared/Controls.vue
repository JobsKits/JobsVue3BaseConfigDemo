<script setup>
import { browser } from '@jobs-vue/shell/browser';
import { computed, getCurrentInstance, nextTick, onMounted, onUnmounted, ref } from 'vue';
import RefreshDirections from './RefreshDirections.vue';
const props = defineProps({ id: { type: String, required: true } });
const instance = getCurrentInstance();
const value = ref(0);
const menu = ref(false);
const selected = ref('');
const feedback = ref('');
const typed = ref('');
const second = ref('');
const reveal = ref(false);
const refreshing = ref(false);
const rows = ref([]);
const options = ['选项一', '选项二', '选项三'];
const images = ['https://picsum.photos/id/1039/600/380', 'https://picsum.photos/id/1063/600/380', 'https://picsum.photos/id/1043/600/380'];
const forms = ['UITextFieldDemoVC', 'UITextViewDemoVC'];
const overlays = ['FSPopoverDemoVC', 'UIAlertDemoVC', 'ToastDemoVC', 'JobsSideDrawerDemoVC'];
const listIDs = ['FoldTableDemoVC', 'EmptyTableViewDemoVC', 'EmptyCollectionViewDemoVC'];
const carouselIDs = ['JobsMarqueeDemoVC', 'JobsCardStackDemoVC', 'PicLoadDemoVC'];
const mode = computed(() => {
    if (forms.includes(props.id))
        return 'field';
    if (overlays.includes(props.id))
        return 'overlay';
    if (listIDs.includes(props.id))
        return 'list';
    if (props.id === 'RichTextDemoVC')
        return 'text';
    if (carouselIDs.includes(props.id))
        return 'carousel';
    if (props.id === 'JobsSwiftCalendarDemoVC')
        return 'date';
    if (props.id === 'GestureUnlockDemoVC' || props.id === 'SlideToUnlockDemoVC')
        return 'gesture';
    if (props.id === 'JobsSwiftExcelDemoVC')
        return 'table';
    if (props.id === 'TabBarDemoVC')
        return 'tabs';
    return 'button';
});
const retainedRows = computed(() => props.id === 'FoldTableDemoVC' && !menu.value ? rows.value.slice(0, 1) : rows.value);
const gridRows = computed(() => props.id === 'EmptyCollectionViewDemoVC');
const failedImages = ref(new Set());
const dropdownTrigger = ref();
const today = new Date();
const pickedDate = ref([today.getFullYear(), today.getMonth() + 1, today.getDate()]
    .map(value => String(value).padStart(2, '0')).join('-'));
const pattern = ref([]);
const patternStorage = 'jobs.vue.gesture-demo';
let dragging = false;
let cycle;
let rect;
let carouselPointer;
function choose(option) {
    selected.value = option;
    feedback.value = `已选：${option}`;
    closeDropdown();
}
function closeDropdown() {
    if (!menu.value) return;
    menu.value = false;
    dropdownTrigger.value?.focus();
}
function alert() {
    browser.showModal({
        title: '网页对话框',
        content: '请选择确定或取消。',
        success: result => { feedback.value = result.confirm ? '已确定' : '已取消'; },
    });
}
function showToast() {
    browser.showToast({ title: '操作完成', icon: 'success', duration: 1400 });
}
function loadRows(extend = false) {
    if (refreshing.value)
        return;
    refreshing.value = true;
    clearTimeout(cycle);
    cycle = setTimeout(() => {
        const start = extend ? (rows.value[rows.value.length - 1] ?? 0) : 0;
        rows.value = [...(extend ? rows.value : []), ...Array.from({ length: 8 }, (_, index) => start + index + 1)];
        refreshing.value = false;
    }, 350);
}
function longRow(row) {
    browser.showActionSheet({ itemList: ['选择该行', '删除该行'], success: result => {
            if (result.tapIndex === 0) {
                feedback.value = `已选第 ${row} 行`;
                return;
            }
            rows.value = rows.value.filter(item => item !== row);
        } });
}
function selectDate(event) {
    pickedDate.value = event.detail.value;
}
function carouselChange(event) {
    value.value = event.detail.current;
}
function startCarouselSwipe(event) {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    carouselPointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
}
function finishCarouselSwipe(event) {
    if (carouselPointer?.id !== event.pointerId) return;
    const dx = event.clientX - carouselPointer.x;
    const dy = event.clientY - carouselPointer.y;
    carouselPointer = undefined;
    if (Math.abs(dx) > Math.max(36, Math.abs(dy))) {
        value.value = (value.value + (dx < 0 ? 1 : images.length - 1)) % images.length;
    }
}
function acquireGrid() {
    if (!instance?.proxy)
        return;
    browser.createSelectorQuery().in(instance.proxy).select('.gesture-grid').boundingClientRect(result => {
        if (!result || Array.isArray(result))
            return;
        const { left, top, width, height } = result;
        if (left === undefined || top === undefined || !width || !height)
            return;
        rect = { left, top, width, height };
    }).exec();
}
function visitDot(index) {
    if (!pattern.value.includes(index))
        pattern.value = [...pattern.value, index];
}
function motion(event) {
    const point = event.touches?.[0];
    if (!point || !rect)
        return;
    dragging = true;
    const x = (point.clientX ?? point.pageX) - rect.left;
    const y = (point.clientY ?? point.pageY) - rect.top;
    const col = Math.floor(x / rect.width * 3);
    const row = Math.floor(y / rect.height * 3);
    if (col >= 0 && col < 3 && row >= 0 && row < 3)
        visitDot(row * 3 + col + 1);
}
function finishGesture() {
    if (!dragging)
        return;
    dragging = false;
    verifyPattern();
}
function verifyPattern() {
    if (pattern.value.length < 4) {
        feedback.value = '至少选择四个点。';
        return;
    }
    const current = pattern.value.join('-');
    const saved = browser.getStorageSync(patternStorage);
    if (!saved) {
        browser.setStorageSync(patternStorage, current);
        feedback.value = '已保存演示手势。';
    }
    else {
        feedback.value = saved === current ? '手势已解锁。' : '手势不匹配。';
    }
    pattern.value = [];
}
function slide(event) {
    value.value = event.detail.value;
    if (value.value >= 90)
        feedback.value = '已解锁';
    else
        value.value = 0;
}
function dismissKeyboard() {
    browser.hideKeyboard();
}
function resetPattern() {
    browser.removeStorageSync(patternStorage);
    pattern.value = [];
    feedback.value = '已清除演示图案';
}
onMounted(() => {
    if (props.id === 'FoldTableDemoVC')
        loadRows();
    if (mode.value === 'gesture')
        void nextTick(acquireGrid);
});
onUnmounted(() => clearTimeout(cycle));
</script>

<template>
  <div class="lab">
    <template v-if="mode === 'field'">
      <span class="lab-headline">{{ id === 'UITextViewDemoVC' ? '多行文本输入' : '普通输入与密码' }}</span>
      <textarea v-if="id === 'UITextViewDemoVC'" v-model="typed" maxlength="160" placeholder="输入多行文本" />
      <input v-else v-model="typed" placeholder="输入文本" enterkeyhint="next" />
      <template v-if="id !== 'UITextViewDemoVC'">
        <input v-model="second" :type="reveal ? 'text' : 'password'" placeholder="输入密码" enterkeyhint="done" />
        <button class="secondary" @click="reveal = !reveal">{{ reveal ? '隐藏密码' : '显示密码' }}</button>
      </template>
      <span class="lab-caption">输入 {{ typed.length }} 个字符</span>
      <div class="lab-row">
        <button @click="dismissKeyboard">收起键盘</button>
        <button class="secondary" @click="typed = ''; second = ''">清空</button>
      </div>
    </template>
    <template v-else-if="mode === 'overlay'">
      <div v-if="id === 'FSPopoverDemoVC'" class="dropdown" @keydown.esc.stop="closeDropdown">
        <button ref="dropdownTrigger" :aria-expanded="menu" aria-controls="demo-dropdown"
          @click="menu = !menu" v-longpress="() => { menu = true }">{{ selected || '展开选择' }} ▾</button>
        <div v-show="menu" id="demo-dropdown" class="lab-card dropdown-panel">
          <button v-for="option in options" :key="option" class="secondary" :aria-pressed="selected === option" @click="choose(option)">{{ option }}</button>
        </div>
      </div>
      <template v-else-if="id === 'JobsSideDrawerDemoVC'">
        <button @click="menu = !menu">{{ menu ? '关闭抽屉' : '打开抽屉' }}</button>
        <div class="drawer-preview">
          <div class="drawer-host" :class="{ shifted: menu }">内容区</div>
          <div class="drawer-side" :class="{ shown: menu }" @click="menu = false">侧栏 · 点击收起</div>
        </div>
      </template>
      <button v-else-if="id === 'ToastDemoVC'" @click="showToast">显示提示</button>
      <button v-else @click="alert">弹出确定／取消</button>
    </template>
    <RefreshDirections v-else-if="id === 'JobsSwiftRefresherDemoVC'" />
    <template v-else-if="mode === 'list'">
      <div class="lab-row">
        <button id="jobs-uni-reload" :disabled="refreshing" @click="loadRows(false)">{{ refreshing ? '加载中' : '重新加载' }}</button>
        <button class="secondary" :disabled="refreshing || !rows.length" @click="loadRows(true)">加载更多</button>
        <button v-if="id === 'FoldTableDemoVC'" class="secondary" @click="menu = !menu">{{ menu ? '收起' : '展开' }}</button>
        <button v-else class="secondary" :disabled="refreshing || !rows.length" @click="rows = []">清空</button>
      </div>
      <div class="list">
        <div v-if="!rows.length" class="lab-card empty">{{ refreshing ? '正在刷新…' : '暂无数据' }}</div>
        <div v-else class="rows" :class="{ grid: gridRows }">
          <div v-for="row in retainedRows" :key="row" class="lab-card" @click="feedback = '已进入第 ' + row + ' 行'" v-longpress="() => { longRow(row) }">第 {{ row }} 行</div>
        </div>
      </div>
    </template>
    <template v-else-if="mode === 'date'">
      <span class="lab-headline">选择日期</span>
      <BrowserPicker mode="date" :value="pickedDate" @change="selectDate">
        <div class="lab-card">{{ pickedDate }} ▾</div>
      </BrowserPicker>
      <span class="lab-caption">当前选中{{ pickedDate }}</span>
    </template>
    <template v-else-if="mode === 'text'">
      <div class="lab-row"><button class="secondary" @click="menu = !menu">{{ menu ? '关闭强调' : '强调文字' }}</button></div>
      <textarea v-model="typed" placeholder="编辑后实时预览" />
      <div class="lab-card lab-output" :class="{ emphasis: menu }" @click="feedback = '文字预览已点按'">
        <span>{{ typed || '文字预览 · Vue Demo' }}</span>
      </div>
    </template>
    <template v-else-if="mode === 'carousel'">
      <div class="carousel-gesture" @pointerdown="startCarouselSwipe" @pointerup="finishCarouselSwipe"
        @pointercancel="carouselPointer = undefined">
        <BrowserCarousel :current="value" circular indicator-dots :autoplay="id === 'JobsMarqueeDemoVC'" class="cards" @change="carouselChange">
        <BrowserSlide v-for="(image, index) in images" :key="image">
          <div class="lab-card slide">
            <img v-if="id === 'PicLoadDemoVC' && !failedImages.has(image)" :src="image" :alt="'示例图片 ' + (index + 1)"
              class="slide-image" @error="failedImages.add(image)" />
            <span v-else>{{ failedImages.has(image) ? '图片加载失败' : '卡片 ' + (index + 1) }}</span>
          </div>
        </BrowserSlide>
        </BrowserCarousel>
      </div>
      <span class="lab-caption">滑动或点按选择 · 当前 {{ value + 1 }}</span>
      <div class="lab-row">
        <button class="secondary" @click="value = (value + 2) % 3">上一项</button>
        <button @click="value = (value + 1) % 3">下一项</button>
      </div>
    </template>
    <template v-else-if="mode === 'gesture'">
      <template v-if="id === 'SlideToUnlockDemoVC'">
        <div class="lab-card"><BrowserSlider :value="value" :disabled="feedback === '已解锁'" @change="slide" /></div>
        <button class="secondary" @click="value = 0; feedback = ''">重置</button>
      </template>
      <template v-else>
        <div class="lab-card gesture-grid" @touchstart="acquireGrid" @touchmove.stop.prevent="motion" @touchend="finishGesture">
          <div v-for="index in 9" :key="index" class="dot-cell" @click="visitDot(index)">
            <span class="dot" :class="{ active: pattern.includes(index) }">{{ index }}</span>
          </div>
        </div>
        <span class="lab-caption">滑动连点或逐点点击，首次输入保存本地演示图案。</span>
        <div class="lab-row">
          <button @click="verifyPattern">确认图案</button>
          <button class="secondary" @click="pattern = []; feedback = ''">清空输入</button>
          <button class="danger" @click="resetPattern">重置图案</button>
        </div>
      </template>
    </template>
    <template v-else-if="mode === 'table'">
      <span class="lab-caption">横向滚动查看列，首列固定。点按单元格查看坐标。</span>
      <div class="table-viewport">
        <div v-for="row in 8" :key="row" class="table-row" :class="{ 'table-header': row === 1 }">
          <span class="table-cell sticky">{{ row === 1 ? '项目' : '记录 ' + (row - 1) }}</span>
          <span v-for="col in 8" :key="col" class="table-cell" @click="feedback = '第 ' + row + ' 行 / 第 ' + (col + 1) + ' 列'">
            {{ row === 1 ? '字段 ' + col : row * 100 + col }}
          </span>
        </div>
      </div>
    </template>
    <template v-else-if="mode === 'tabs'">
      <div class="lab-card tab-preview">{{ ['Demo', '消息', '我的'][value] }}</div>
      <div class="lab-row"><button v-for="(tab, index) in ['Demo', '消息', '我的']" :key="tab" :class="{ secondary: value !== index }" @click="value = index">{{ tab }}</button></div>
    </template>
    <template v-else>
      <div class="lab-card dial">{{ value }}</div>
      <div class="lab-row">
        <button class="secondary" :disabled="value <= 0" @click="value--">−</button>
        <button @click="value++; feedback = '已点按 ' + value + ' 次'" v-longpress="() => { feedback = '已长按' }">＋</button>
        <button class="secondary" @click="value = 0; feedback = '已重置'">重置</button>
      </div>
    </template>
    <span v-if="feedback" class="lab-caption" role="status">{{ feedback }}</span>
  </div>
</template>

<style src="../../lab.css"></style>
<style scoped>
.carousel-gesture { touch-action: pan-y; }
.dropdown { position: relative; align-self: flex-start; }
.dropdown-panel { position: absolute; top: 100%; left: 0; z-index: 10; min-width: 140px; display: flex; flex-direction: column; gap: 3px; }
.drawer-preview { height: 205px; position: relative; overflow: hidden; border: 1px solid var(--border, #dadde4); border-radius: 10px; }
.drawer-host, .drawer-side { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: var(--surface, #f1f2f7); transition: transform .2s ease; }
.drawer-host.shifted { transform: translateX(50%); }
.drawer-side { width: 50%; transform: translateX(-100%); background: var(--accent, #0069d9); color: var(--accent-text, #fff); }
.drawer-side.shown { transform: translateX(0); }
.list { height: 420px; min-height: 200px; }
.rows { display: flex; flex-direction: column; gap: 8px; }
.rows.grid { flex-direction: row; flex-wrap: wrap; }
.rows.grid .lab-card { width: calc(50% - 5px); box-sizing: border-box; }
.empty, .tab-preview { text-align: center; padding: 35px 12px; }
.emphasis { color: var(--accent, #0069d9); font-size: 20px; font-weight: 700; }
.cards { height: 215px; }
.slide { height: 100%; box-sizing: border-box; display: flex; align-items: center; justify-content: center; font-size: 19px; overflow: hidden; }
.slide-image { width: 100%; height: 100%; }
.dial { text-align: center; font-size: 44px; font-variant-numeric: tabular-nums; }
.gesture-grid { box-sizing: border-box; display: grid; grid-template-columns: repeat(3, 1fr); width: 260px; height: 260px; max-width: 100%; align-self: center; padding: 0; touch-action: none; }
.dot-cell { display: flex; align-items: center; justify-content: center; }
.dot { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 25px; border: 2px solid var(--border, #dadde4); }
.dot.active { border-color: var(--accent, #0069d9); background: var(--accent, #0069d9); color: var(--accent-text, #fff); }
.table-viewport { width: 100%; border: 1px solid var(--border, #dadde4); }
.table-row { display: flex; width: 760px; }
.table-cell { display: inline-block; padding: 8px; width: 84px; box-sizing: border-box; background: var(--bg, #fff); border-right: 1px solid var(--border, #dadde4); border-bottom: 1px solid var(--border, #dadde4); }
.table-header .table-cell, .sticky { background: var(--surface, #f1f2f7); font-weight: 650; }
.sticky { position: sticky; left: 0; z-index: 2; }
</style>
