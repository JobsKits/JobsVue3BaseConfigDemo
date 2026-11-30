<script setup>
import { browser } from '@jobs-vue/shell/browser';
import { onMounted, ref } from 'vue';
const props = defineProps({ id: { type: String, required: true } });
const rows = ref([]);
const name = ref('');
const age = ref('');
const selected = ref('');
const message = ref('');
function read() {
    try {
        const value = browser.getStorageSync('jobs.vue.db.' + props.id);
        rows.value = Array.isArray(value) ? value : [];
        message.value = `已读取 ${rows.value.length} 条记录`;
        if (!rows.value.some(item => item.id === selected.value))
            selected.value = '';
    }
    catch {
        message.value = '读取失败';
    }
}
function write(next, feedback) {
    try {
        browser.setStorageSync('jobs.vue.db.' + props.id, next);
        rows.value = next;
        message.value = feedback;
    }
    catch {
        message.value = '写入本地存储失败';
    }
}
function query() {
    read();
}
function change(update) {
    const newName = name.value.trim();
    const newAge = Number(age.value);
    if (!newName || !String(age.value).trim() || !Number.isInteger(newAge) || newAge < 0 || newAge > 150) {
        message.value = '请输入姓名和 0 到 150 的年龄。';
        return;
    }
    const entry = { id: update ? selected.value : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: newName, age: newAge };
    write(update ? rows.value.map(item => item.id === entry.id ? entry : item) : [...rows.value, entry], update ? `已修改 ${entry.name}` : `已写入 ${entry.name}`);
}
function clearForm() {
    selected.value = '';
    name.value = '';
    age.value = '';
}
function remove(all) {
    browser.showModal({
        title: all ? '清空记录？' : '删除选中记录？',
        content: '确认后将写回本机存储。',
        success(result) {
            if (!result.confirm)
                return;
            write(all ? [] : rows.value.filter(item => item.id !== selected.value), all ? '已清空' : '已删除');
            clearForm();
        },
    });
}
function select(item) {
    selected.value = item.id;
    name.value = item.name;
    age.value = String(item.age);
}
onMounted(read);
</script>

<template>
  <div class="lab">
    <input v-model="name" placeholder="输入姓名" />
    <input v-model="age" type="number" placeholder="输入年龄" />
    <div class="lab-row">
      <button @click="change(false)">新增</button>
      <button class="secondary" :disabled="!selected" @click="change(true)">修改选中项</button>
    </div>
    <div class="lab-row">
      <button class="danger" :disabled="!selected" @click="remove(false)">删除选中项</button>
      <button class="secondary" @click="query">查询全部</button>
      <button class="secondary" @click="clearForm">清空输入</button>
    </div>
    <button v-if="id === 'WCDBDemoVC'" class="danger" :disabled="!rows.length" @click="remove(true)">清空记录</button>
    <span class="lab-caption">记录保存在当前浏览器，每个数据库 Demo 使用独立的存储键。</span>
    <div class="lab-card">
      <span class="lab-headline">{{ rows.length ? rows.length + ' 条记录' : '暂无数据' }}</span>
      <button v-for="item in rows" :key="item.id" class="record secondary" :aria-pressed="selected === item.id" @click="select(item)">
        <span>{{ item.name }} · {{ item.age }}</span>
      </button>
      <span class="lab-caption" role="status">{{ message }}</span>
    </div>
  </div>
</template>

<style src="./lab.css"></style>
<style scoped>
.lab .record { display: block; width: 100%; text-align: start; border-bottom: 1px solid var(--border); }
.lab .record[aria-pressed=true] { background: var(--accent); color: var(--accent-text); }
</style>
