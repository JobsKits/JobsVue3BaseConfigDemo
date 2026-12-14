<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { locale, tr as translateShell } from '@jobs-vue/shell';
import { deletePerson, findPeople, importVueLegacyPeople, openPeopleDatabase, savePerson } from './browser-database.js';
import translations from './database-localizations.json';

const tr = (key) => translations[locale.value]?.[key] ?? translateShell(key);
const nameInput = ref(null);
const deleteDialog = ref(null);
const name = ref('');
const age = ref('');
const query = ref('');
const rows = ref([]);
const editing = ref();
const deleting = ref();
const writing = ref(false);
const ready = ref(false);
const connecting = ref(false);
const status = ref('正在打开数据库');
const queryFailed = ref(false);
let database;
let disposed = false;
let readVersion = 0;

async function refresh() {
  if (!database || !ready.value || writing.value) return;
  const version = ++readVersion;
  try {
    const result = await findPeople(database, query.value);
    if (!disposed && version === readVersion) {
      rows.value = result;
      queryFailed.value = false;
    }
  } catch {
    if (!disposed && version === readVersion) queryFailed.value = true;
  }
}

async function connect() {
  if (connecting.value) return;
  connecting.value = true;
  status.value = '正在打开数据库';
  try {
    const connection = await openPeopleDatabase(() => {
      if (!disposed) status.value = '关闭占用数据库的其他标签页后重试。';
    });
    if (disposed) {
      connection.close();
      return;
    }
    database = connection;
    connection.onversionchange = () => {
      connection.close();
      database = undefined;
      ready.value = false;
      readVersion += 1;
      status.value = '存储操作失败';
    };
    await importVueLegacyPeople(connection);
    if (disposed || database !== connection) return;
    ready.value = true;
    status.value = '';
    await refresh();
  } catch {
    database?.close();
    database = undefined;
    if (!disposed) status.value = '存储操作失败';
  } finally {
    connecting.value = false;
  }
}

function clearEditor() {
  editing.value = undefined;
  name.value = '';
  age.value = '';
}

function edit(row) {
  editing.value = row;
  name.value = row.name;
  age.value = row.age;
  nextTick(() => nameInput.value?.focus());
}

async function change(operation, message, resetEditor) {
  if (!database || !ready.value || writing.value) return;
  writing.value = true;
  readVersion += 1;
  try {
    const result = await operation(database);
    if (!disposed && ready.value) {
      status.value = {
        saved: message,
        changed: '记录已在其他标签页更改，请重新操作。',
        missing: '找不到此键',
      }[result];
      if (resetEditor && result === 'saved') clearEditor();
    }
  } catch {
    if (!disposed) status.value = '存储操作失败';
  } finally {
    writing.value = false;
    if (!disposed) await refresh();
  }
}

function submit() {
  const fields = { name: name.value.trim(), age: Number(age.value) };
  if (!fields.name || age.value === '' || !Number.isInteger(fields.age) || fields.age < 0 || fields.age > 150) return;
  return change((connection) => savePerson(connection, fields, editing.value), '已写入', true);
}

function requestDelete(row) {
  deleting.value = row;
  deleteDialog.value.showModal();
}

function remove() {
  const expected = deleting.value;
  deleteDialog.value.close();
  if (!expected) return;
  return change((connection) => deletePerson(connection, expected), '已删除', editing.value?.id === expected.id);
}

function reload() {
  if (ready.value) return refresh();
  return connect();
}

watch(query, refresh);
onMounted(() => {
  window.addEventListener('focus', refresh);
  return connect();
});
onBeforeUnmount(() => {
  disposed = true;
  window.removeEventListener('focus', refresh);
  database?.close();
});
</script>

<template>
  <div class="lab browser-database">
    <form class="lab-card" @submit.prevent="submit">
      <fieldset :disabled="!ready || writing">
        <label>
          {{ tr('姓名') }}
          <input ref="nameInput" v-model="name" type="text" pattern=".*\S.*" required maxlength="80" autocomplete="off" />
        </label>
        <label>
          {{ tr('年龄') }}
          <input v-model="age" type="number" required min="0" max="150" step="1" inputmode="numeric" />
        </label>
        <div class="lab-row">
          <button type="submit">{{ tr(editing === undefined ? '新增记录' : '保存记录') }}</button>
          <button v-if="editing !== undefined" type="button" class="secondary" @click="clearEditor">{{ tr('取消编辑') }}</button>
        </div>
      </fieldset>
    </form>

    <section class="lab-card database-results" :aria-busy="connecting || writing">
      <label>
        {{ tr('按姓名前缀查询') }}
        <input v-model="query" type="search" :disabled="!ready" autocomplete="off" />
      </label>
      <p v-if="status || queryFailed" class="lab-caption" role="status">{{ tr(queryFailed ? '存储操作失败' : status) }}</p>
      <ul v-if="ready && rows.length" class="database-rows">
        <li v-for="row in rows" :key="row.id" class="database-row" :class="{ editing: editing?.id === row.id }">
          <div><strong>{{ row.name }}</strong> <small>{{ row.age }}</small></div>
          <div class="lab-row">
            <button type="button" class="secondary" :disabled="writing" @click="edit(row)">{{ tr('编辑') }}</button>
            <button type="button" class="secondary remove-record" :disabled="writing" @click="requestDelete(row)">{{ tr('删除') }}</button>
          </div>
        </li>
      </ul>
      <p v-if="ready && !rows.length" class="lab-caption">{{ tr('没有记录') }}</p>
      <button type="button" class="secondary" :disabled="connecting || writing" @click="reload">
        {{ tr('点击重新加载') }}
      </button>
    </section>

    <dialog ref="deleteDialog" class="browser-dialog" aria-labelledby="database-delete-title" @close="deleting = undefined">
      <h2 id="database-delete-title">{{ tr('删除') }}</h2>
      <p>{{ deleting?.name }}</p>
      <form method="dialog" @submit.prevent="remove">
        <button type="button" class="secondary" autofocus @click="deleteDialog.close()">{{ tr('取消') }}</button>
        <button type="submit" class="danger">{{ tr('删除') }}</button>
      </form>
    </dialog>
  </div>
</template>

<style src="../../lab.css"></style>
<style scoped>
.browser-database {
  max-width: 700px;
  margin-inline: auto;
  padding-inline: 0;
}
.browser-database fieldset,
.database-results {
  display: grid;
  gap: 12px;
  min-width: 0;
}
.browser-database fieldset {
  margin: 0;
  padding: 0;
  border: 0;
}
.browser-database fieldset:disabled {
  opacity: .65;
}
.browser-database label {
  display: grid;
  gap: 5px;
}
.database-results p,
.database-rows {
  margin: 0;
}
.database-rows {
  list-style: none;
  padding: 0;
}
.database-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 14px;
  padding: 7px 8px;
  border-bottom: 1px solid var(--border);
  overflow-wrap: anywhere;
}
.database-row > div:first-child {
  flex: 1 1 110px;
  min-width: 0;
}
.database-row.editing {
  border-inline-start: 3px solid var(--accent);
}
.database-row small {
  color: var(--muted);
}
.database-row .lab-row button {
  flex: 0 1 auto;
}
.database-row .remove-record {
  color: var(--danger);
}
</style>
