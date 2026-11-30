<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { languages, prefs, setPreference, themes, tr } from '@jobs-vue/shell';
const props = defineProps({ showTheme: { type: Boolean, default: true } });
const active = ref('');
const root = ref();
const toggle = (name) => { active.value = active.value === name ? '' : name; };
function outside(event) {
  if (!root.value?.contains(event.target)) active.value = '';
}
function escape(event) {
  if (event.key !== 'Escape' || !active.value) return;
  root.value.querySelector('[aria-expanded="true"]')?.focus();
  active.value = '';
}
onMounted(() => document.addEventListener('pointerdown', outside));
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside));
</script>

<template>
  <div ref="root" class="preference-menu" @keydown="escape">
    <div v-for="choice in (props.showTheme ? ['theme', 'language'] : ['language'])" :key="choice" class="pref-anchor">
      <button class="tool-button" :aria-label="tr(choice === 'theme' ? '主题切换' : '语言切换')"
        :aria-expanded="active === choice" @click="toggle(choice)">
        <span aria-hidden="true">{{ choice === 'theme' ? '◐' : '🌐' }}</span>
        <span class="pref-label">{{ tr(choice === 'theme' ? '主题' : '语言') }}</span>
      </button>
      <Transition name="roll">
        <div v-if="active === choice" class="pref-options">
          <button v-for="[value, icon, label] in (choice === 'theme' ? themes : languages)" :key="value"
            :aria-pressed="prefs[choice] === value"
            @click="setPreference(choice, value); active = ''">
            <span aria-hidden="true">{{ icon }}</span>
            <span>{{ tr(label) }}</span>
            <span v-if="prefs[choice] === value" aria-hidden="true">✓</span>
          </button>
        </div>
      </Transition>
    </div>
  </div>
</template>
