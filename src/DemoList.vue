<script setup>
import { translateCatalogText } from '@jobs-vue/catalog';
import { supportsDemo } from '@jobs-vue/demos';
import { locale, prefs, tr } from '@jobs-vue/shell';
defineProps({ entries: { type: Array, required: true } });
defineEmits(['open', 'pin']);
const title = (item) => translateCatalogText(item.title, locale.value);
</script>

<template>
  <ul class="result-list">
    <li v-for="item in entries" :key="item.id">
      <a class="demo-link" :href="'#demo/' + encodeURIComponent(item.id)" @click="$emit('open', $event, item.id)">
        <span class="demo-name">{{ title(item) }}</span>
        <small>{{ item.id }}</small>
      </a>
      <span v-if="!item.children?.length && !supportsDemo(item.id)" class="pending">{{ tr('待移植') }}</span>
      <button class="pin" :aria-label="tr(prefs.pinned.includes(item.id) ? '取消置顶' : '置顶') + ' ' + title(item)"
        :aria-pressed="prefs.pinned.includes(item.id)" @click="$emit('pin', item.id)">{{ prefs.pinned.includes(item.id) ? '★' : '☆' }}</button>
    </li>
  </ul>
</template>
