import { h, onUnmounted, ref, watchEffect } from 'vue';
import { tr } from './preferences.js';

const slider = {
  props: ['value', 'min', 'max', 'step', 'disabled', 'showValue'],
  emits: ['change', 'changing'],
  setup(props, { emit }) {
    const update = (event, name) => emit(name, { detail: { value: event.target.valueAsNumber } });
    return () => h('label', [
      h('input', {
        type: 'range', value: props.value, min: props.min ?? 0, max: props.max ?? 100, step: props.step ?? 1,
        disabled: props.disabled, 'aria-label': tr('调整数值'), onInput: (event) => update(event, 'changing'),
        onChange: (event) => update(event, 'change'),
      }),
      props.showValue ? h('output', String(props.value)) : null,
    ]);
  },
};

const picker = {
  props: ['value', 'end'],
  emits: ['change'],
  setup(props, { emit, slots }) {
    return () => h('label', [
      slots.default?.(),
      h('input', {
        type: 'date', value: props.value, max: props.end, 'aria-label': tr('选择日期'),
        onChange: (event) => emit('change', { detail: { value: event.target.value } }),
      }),
    ]);
  },
};

const carousel = {
  props: { current: { type: Number, default: 0 }, autoplay: Boolean },
  emits: ['change'],
  setup(props, { emit, slots }) {
    const current = ref(props.current);
    let interval;
    const slides = () => slots.default?.().flatMap((node) => typeof node.type === 'symbol' && Array.isArray(node.children) ? node.children : [node]) ?? [];
    const select = (id) => { current.value = id; emit('change', { detail: { current: id } }); };
    watchEffect(() => { current.value = props.current; });
    watchEffect(() => {
      clearInterval(interval);
      if (props.autoplay && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        interval = setInterval(() => { const count = slides().length; if (count) select((current.value + 1) % count); }, 2800);
      }
    });
    onUnmounted(() => clearInterval(interval));
    return () => {
      const items = slides();
      return h('div', { class: 'native-carousel' }, [
        items[current.value] ?? items[0],
        h('div', { class: 'carousel-navigation' }, items.map((item, index) => h('button', {
          type: 'button', class: 'carousel-dot', 'aria-pressed': index === current.value,
          'aria-label': tr('切换图片') + ' ' + (index + 1), onClick: () => select(index),
        }, index === current.value ? '●' : '○'))),
      ]);
    };
  },
};

const longPress = new WeakMap();

export function installBrowserControls(app) {
  app.component('BrowserSlider', slider);
  app.component('BrowserPicker', picker);
  app.component('BrowserCarousel', carousel);
  app.component('BrowserSlide', { setup: (_, { slots }) => () => h('div', slots.default?.()) });
  app.directive('longpress', {
    mounted(element, { value }) {
      const behavior = { value };
      let timer;
      let activated = false;
      const reset = () => { window.clearTimeout(timer); };
      const start = (event) => {
        if (event.button !== 0) return;
        activated = false;
        reset();
        timer = window.setTimeout(() => {
          activated = true;
          behavior.value(event);
        }, 550);
      };
      const contextmenu = (event) => {
        event.preventDefault();
        reset();
        if (!activated) behavior.value(event);
      };
      const click = (event) => {
        if (!activated) return;
        activated = false;
        event.preventDefault();
        event.stopImmediatePropagation();
      };
      element.addEventListener('pointerdown', start);
      element.addEventListener('pointerup', reset);
      element.addEventListener('pointercancel', reset);
      element.addEventListener('pointerleave', reset);
      element.addEventListener('contextmenu', contextmenu);
      element.addEventListener('click', click, true);
      behavior.remove = () => {
        reset();
        element.removeEventListener('pointerdown', start);
        element.removeEventListener('pointerup', reset);
        element.removeEventListener('pointercancel', reset);
        element.removeEventListener('pointerleave', reset);
        element.removeEventListener('contextmenu', contextmenu);
        element.removeEventListener('click', click, true);
      };
      longPress.set(element, behavior);
    },
    updated(element, { value }) { longPress.get(element).value = value; },
    unmounted(element) { longPress.get(element)?.remove(); longPress.delete(element); },
  });
}
