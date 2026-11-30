import { tr } from './preferences.js';

const themeQuery = typeof window === 'undefined' ? null : window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new WeakMap();

function showDialog({ title, content, choices, focusValue }, onChoice) {
  const dialog = document.createElement('dialog');
  dialog.className = 'browser-dialog';
  const heading = document.createElement('h2');
  heading.textContent = title;
  dialog.setAttribute('aria-label', title);
  const body = document.createElement('div');
  body.append(content instanceof Node ? content : document.createTextNode(content ?? ''));
  const form = document.createElement('form');
  form.method = 'dialog';
  for (const [value, label] of choices) {
    const button = document.createElement('button');
    button.className = 'tool-button';
    button.value = String(value);
    button.textContent = label;
    if (value === focusValue) button.autofocus = true;
    form.append(button);
  }
  dialog.append(heading, body, form);
  dialog.addEventListener('close', () => {
    const value = dialog.returnValue;
    dialog.remove();
    onChoice?.(value);
  }, { once: true });
  document.body.append(dialog);
  dialog.showModal();
}

function selectFiles({ count = 1, success, fail }, kind) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = kind + '/*';
  input.multiple = count > 1;
  input.addEventListener('change', () => {
    const files = Array.from(input.files ?? []).slice(0, count);
    if (!files.length) return;
    const tempFiles = files.map((file) => ({
      path: URL.createObjectURL(file), size: file.size, name: file.name, type: file.type,
    }));
    const paths = tempFiles.map(({ path }) => path);
    success?.({ tempFiles, tempFilePaths: paths, tempFilePath: paths[0] });
  }, { once: true });
  try { input.click(); }
  catch (error) { fail?.(error); }
}

function fetchTask(options, transform, prepare = () => ({})) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), options.timeout ?? 10_000);
  Promise.resolve().then(prepare).then((init) => fetch(options.url, {
    ...init,
    signal: controller.signal,
  })).then(async (response) => {
    const parsed = await transform(response);
    options.success?.({ ...parsed, statusCode: response.status, header: Object.fromEntries(response.headers) });
  }).catch((error) => options.fail?.(error)).finally(() => window.clearTimeout(timer));
  return { abort: () => controller.abort() };
}

function socketTask({ url, fail }) {
  try {
    const socket = new WebSocket(url);
    return {
      onOpen: (callback) => socket.addEventListener('open', callback),
      onMessage: (callback) => socket.addEventListener('message', callback),
      onError: (callback) => socket.addEventListener('error', callback),
      onClose: (callback) => socket.addEventListener('close', callback),
      send({ data, success, fail: onError }) {
        try {
          socket.send(data);
          success?.();
        } catch (error) {
          onError?.(error);
        }
      },
      close({ code, reason } = {}) { socket.close(code, reason); },
    };
  } catch (error) {
    fail?.(error);
    return undefined;
  }
}

function canvasContext(id) {
  const canvas = document.getElementById(id);
  if (!(canvas instanceof HTMLCanvasElement)) return undefined;
  const width = Math.max(1, Math.round(canvas.clientWidth));
  const height = Math.max(1, Math.round(canvas.clientHeight));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return undefined;
  return new Proxy(context, {
    get(target, key) {
      switch (key) {
        case 'setFillStyle': return (value) => { target.fillStyle = value; };
        case 'setStrokeStyle': return (value) => { target.strokeStyle = value; };
        case 'setLineWidth': return (value) => { target.lineWidth = value; };
        case 'setLineCap': return (value) => { target.lineCap = value; };
        case 'setLineJoin': return (value) => { target.lineJoin = value; };
        case 'setTextAlign': return (value) => { target.textAlign = value; };
        case 'setFontSize': return (value) => { target.font = String(value) + 'px sans-serif'; };
        case 'draw': return () => {};
        default: return typeof target[key] === 'function' ? target[key].bind(target) : target[key];
      }
    },
  });
}

function createSelectorQuery() {
  let parent = document;
  let selector;
  let callback;
  const chain = {
    in(instance) { if (instance?.$el instanceof Element) parent = instance.$el; return chain; },
    select(value) { selector = value; return chain; },
    boundingClientRect(done) { callback = done; return chain; },
    exec() {
      const element = parent.matches?.(selector) ? parent : parent.querySelector(selector);
      callback?.(element?.getBoundingClientRect() ?? null);
    },
  };
  return chain;
}

function writeClipboard({ data, success, fail }) {
  if (!navigator.clipboard) {
    fail?.(new Error(tr('剪贴板暂不可用')));
    return;
  }
  navigator.clipboard.writeText(data).then(() => success?.()).catch((error) => fail?.(error));
}

function readClipboard({ success, fail }) {
  if (!navigator.clipboard) {
    fail?.(new Error(tr('剪贴板暂不可用')));
    return;
  }
  navigator.clipboard.readText().then((data) => success?.({ data })).catch((error) => fail?.(error));
}

export const browser = {
  getStorageSync(key) { return JSON.parse(window.localStorage.getItem(key) ?? 'null'); },
  setStorageSync(key, value) { window.localStorage.setItem(key, JSON.stringify(value)); },
  removeStorageSync(key) { window.localStorage.removeItem(key); },
  setClipboardData: writeClipboard,
  getClipboardData: readClipboard,
  chooseImage: (options) => selectFiles(options, 'image'),
  chooseVideo: (options) => selectFiles(options, 'video'),
  hideKeyboard() { document.activeElement?.blur(); },
  previewImage({ current, urls }) {
    const picture = document.createElement('img');
    picture.src = typeof current === 'string' ? current : urls[current ?? 0];
    picture.alt = tr('图片预览');
    showDialog({ title: tr('图片预览'), content: picture, choices: [['close', tr('关闭')]] });
  },
  showModal({ title, content, showCancel = true, confirmFirst = false, cancelText = tr('取消'), confirmText = tr('确认'), success }) {
    const confirm = ['confirm', confirmText];
    const cancel = ['cancel', cancelText];
    const choices = !showCancel ? [confirm] : confirmFirst ? [confirm, cancel] : [cancel, confirm];
    const focusValue = showCancel && confirmFirst ? 'cancel' : undefined;
    showDialog({ title, content, choices, focusValue }, (value) => success?.({ confirm: value === 'confirm', cancel: value !== 'confirm' }));
  },
  showActionSheet({ itemList, success }) {
    showDialog({ title: tr('操作'), choices: [...itemList.map((item, index) => [index, item]), ['cancel', tr('取消')]] }, (value) => {
      if (/^\d+$/.test(value)) success?.({ tapIndex: Number(value) });
    });
  },
  showToast({ title, duration = 1800 }) {
    const notice = document.createElement('div');
    notice.className = 'browser-toast';
    notice.setAttribute('role', 'status');
    notice.textContent = title;
    document.body.append(notice);
    setTimeout(() => notice.remove(), duration);
  },
  createCanvasContext: canvasContext,
  createSelectorQuery,
  getWindowInfo: () => ({ windowWidth: window.innerWidth, windowHeight: window.innerHeight }),
  getAppBaseInfo: () => ({ theme: document.documentElement.dataset.theme }),
  getLocale: () => document.documentElement.lang,
  onWindowResize: (callback) => window.addEventListener('resize', callback),
  offWindowResize: (callback) => window.removeEventListener('resize', callback),
  onThemeChange(callback) {
    const listener = (event) => callback({ theme: event.matches ? 'dark' : 'light' });
    listeners.set(callback, listener);
    themeQuery?.addEventListener('change', listener);
  },
  offThemeChange(callback) {
    const listener = listeners.get(callback);
    if (listener) themeQuery?.removeEventListener('change', listener);
    listeners.delete(callback);
  },
  createInnerAudioContext() {
    const audio = new Audio();
    return {
      set src(value) { audio.src = value; },
      onPlay(callback) { audio.addEventListener('playing', callback); },
      play() { audio.play().catch(() => {}); },
      stop() { audio.pause(); audio.currentTime = 0; },
      destroy() { audio.pause(); audio.removeAttribute('src'); },
    };
  },
  vibrateShort({ fail }) { if (!navigator.vibrate?.(30)) fail?.(); },
  request(options) {
    const { method, data, header } = options;
    return fetchTask(options, async (response) => ({ data: await response.text() }),
      () => ({ method, body: data, headers: header }));
  },
  uploadFile(options) {
    return fetchTask(options, async (response) => ({ data: await response.text() }), async () => {
      const source = await fetch(options.filePath);
      const body = new FormData();
      body.append(options.name, await source.blob(), 'demo-upload');
      for (const [key, value] of Object.entries(options.formData ?? {})) body.append(key, value);
      return { method: 'POST', body };
    });
  },
  downloadFile(options) {
    return fetchTask(options, async (response) => ({
      tempFilePath: response.ok ? URL.createObjectURL(await response.blob()) : undefined,
    }));
  },
  connectSocket: socketTask,
};
