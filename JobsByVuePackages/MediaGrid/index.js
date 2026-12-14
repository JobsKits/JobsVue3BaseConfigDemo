const maximumItems = 9;
let nextMediaID = 0;

const labels = {
  add: '添加资源', close: '关闭', camera: '相机', gallery: '相册', cancel: '取消',
  remove: '拖动到此处进行删除', mute: '开启声音', unmute: '关闭声音',
  image: '查看图片', video: '播放视频', preview: '媒体预览',
};

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function button(className, text, label, action) {
  const node = element('button', className, text);
  node.type = 'button';
  if (label) node.setAttribute('aria-label', label);
  node.addEventListener('click', action);
  return node;
}

function image(source) {
  const node = element('img');
  node.alt = '';
  node.draggable = false;
  node.src = source;
  return node;
}

function playSafely(player) {
  player.play().catch(() => {});
}

function haptic() {
  window.navigator.vibrate?.(25);
}

function distance(event, start) {
  return Math.hypot(event.clientX - start.x, event.clientY - start.y);
}

function contains(rect, event) {
  return event.clientX >= rect.left && event.clientX <= rect.right
    && event.clientY >= rect.top && event.clientY <= rect.bottom;
}

function normalized(items) {
  const ids = new Set();
  return items.filter(item => {
    if (item?.id == null || !item.src || ids.has(item.id) ||
        !['image', 'animated', 'video'].includes(item.kind)) return false;
    ids.add(item.id);
    return true;
  }).slice(0, maximumItems);
}

function showPreview(items, startIndex, words) {
  const dialog = element('dialog', 'jmg-preview');
  dialog.setAttribute('aria-label', words.preview);
  const pager = element('div', 'jmg-pager');
  const indexStatus = element('span', 'jmg-index');
  indexStatus.setAttribute('aria-live', 'polite');
  const dots = element('div', 'jmg-dots');
  let index = startIndex;
  let muted = true;
  let start = null;
  let pinch = null;
  let activeVideo = null;

  const sound = button('jmg-icon jmg-sound', '♪', words.mute, () => {
    muted = !muted;
    if (activeVideo) activeVideo.muted = muted;
    syncSound();
  });
  function syncSound() {
    sound.hidden = !activeVideo;
    sound.setAttribute('aria-label', muted ? words.mute : words.unmute);
    sound.setAttribute('aria-pressed', String(!muted));
  }

  const pages = items.map(item => {
    const page = element('div', 'jmg-slide');
    if (item.kind === 'video') {
      const video = element('video', 'jmg-video');
      video.src = item.src;
      if (item.poster) video.poster = item.poster;
      video.controls = true;
      video.playsInline = true;
      video.muted = true;
      video.preload = 'metadata';
      page.append(video);
    } else {
      const photo = image(item.src);
      photo.addEventListener('dblclick', () => page.classList.toggle('jmg-zoom'));
      page.append(photo);
    }
    return page;
  });
  const dotButtons = items.map((item, i) => {
    const dot = button('jmg-dot', '', String(i + 1) + ' / ' + items.length, () => showPage(i));
    dots.append(dot);
    return dot;
  });
  function showPage(next, scroll = true) {
    if (next < 0 || next >= items.length) return;
    if (activeVideo && next !== index) activeVideo.pause();
    for (const page of pages) page.classList.remove('jmg-zoom');
    index = next;
    if (scroll) pager.scrollTo({left: pager.clientWidth * index, behavior: 'auto'});
    indexStatus.textContent = String(index + 1) + ' / ' + items.length;
    dotButtons.forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
    activeVideo = pages[index].querySelector('video');
    if (activeVideo) {
      activeVideo.muted = muted;
      playSafely(activeVideo);
    }
    syncSound();
  }

  pager.addEventListener('scroll', () => {
    const nearest = Math.round(pager.scrollLeft / Math.max(1, pager.clientWidth));
    if (nearest !== index) showPage(nearest, false);
  }, { passive: true });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPage(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  pager.addEventListener('pointerdown', event => {
    if (event.target.closest('video') || pages[index].classList.contains('jmg-zoom')) return;
    start = { x: event.clientX, y: event.clientY };
  });
  pager.addEventListener('pointerup', event => {
    if (!start) return;
    const dy = event.clientY - start.y;
    const dx = event.clientX - start.x;
    if (Math.abs(dy) > 64 && Math.abs(dy) > Math.abs(dx) * 1.2) dialog.close();
    else if (event.pointerType === 'mouse' && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
      showPage(index + (dx < 0 ? 1 : -1));
    }
    start = null;
  });
  pager.addEventListener('pointercancel', () => { start = null; });
  pager.addEventListener('touchstart', event => {
    if (event.touches.length !== 2 || !pages[index].querySelector('img')) return;
    start = null;
    const [a, b] = event.touches;
    pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }, { passive: true });
  pager.addEventListener('touchmove', event => {
    if (!pinch || event.touches.length !== 2) return;
    const [a, b] = event.touches;
    const scale = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch;
    if (scale > 1.12 || scale < 0.88) pages[index].classList.toggle('jmg-zoom', scale > 1.12);
  }, { passive: true });
  pager.addEventListener('touchend', () => { pinch = null; }, { passive: true });
  pager.replaceChildren(...pages);
  dialog.append(pager, button('jmg-icon jmg-close', '×', words.close, () => dialog.close()),
    sound, dots, indexStatus);
  dialog.addEventListener('close', () => {
    for (const video of dialog.querySelectorAll('video')) video.pause();
    dialog.remove();
  }, { once: true });
  document.body.append(dialog);
  dialog.showModal();
  showPage(startIndex);
  return () => {
    if (dialog.open) dialog.close();
  };
}

function chooseFiles(source, capacity, sink) {
  const input = element('input');
  input.type = 'file';
  input.accept = source === 'camera' ? 'image/*' : 'image/*,video/*';
  input.multiple = source !== 'camera';
  if (source === 'camera') input.setAttribute('capture', 'environment');
  input.addEventListener('change', () => {
    sink([...input.files].slice(0, capacity));
  }, { once: true });
  input.click();
}

export function createMediaGrid({ items = [], editing = false, onChange, words = {}, requestSource } = {}) {
  const strings = { ...labels, ...words };
  const root = element('div', 'jmg-grid');
  let media = normalized(items);
  let isEditing = editing;
  let gesture;
  let closePreview;
  let sourceDialog;
  let disposed = false;
  let ignoreClick = false;
  const objectURLs = new Set();
  const deleteZone = element('div', 'jmg-delete', '🗑︎ ' + strings.remove);
  deleteZone.setAttribute('aria-hidden', 'true');

  function changed(next) {
    media = normalized(next);
    onChange?.(media.slice());
    render();
  }

  function addFiles(files) {
    if (!isEditing || disposed) return;
    const additions = Array.from(files).filter(file => /^(image|video)\//.test(file.type)).slice(0, maximumItems - media.length)
      .map(file => {
        const src = URL.createObjectURL(file);
        objectURLs.add(src);
        const kind = file.type.startsWith('video/') ? 'video' : file.type === 'image/gif' ? 'animated' : 'image';
        return { id: 'local-' + (++nextMediaID), src, kind };
      });
    if (additions.length) changed([...media, ...additions]);
  }

  function offerSources() {
    const open = source => chooseFiles(source, maximumItems - media.length, addFiles);
    if (requestSource) {
      requestSource(open);
      return;
    }
    sourceDialog = element('dialog', 'jmg-source');
    sourceDialog.setAttribute('aria-label', strings.add);
    const sheet = sourceDialog;
    for (const source of ['camera', 'gallery']) {
      sheet.append(button('', strings[source], '', () => {
        sheet.close();
        open(source);
      }));
    }
    sheet.append(button('jmg-cancel', strings.cancel, '', () => sheet.close()));
    sheet.addEventListener('close', () => sheet.remove(), { once: true });
    document.body.append(sheet);
    sheet.showModal();
  }

  function preview(index) {
    closePreview?.();
    closePreview = showPreview(media.slice(), index, strings);
  }

  function releaseGesture() {
    if (!gesture) return;
    clearTimeout(gesture.timer);
    gesture.ghost?.remove();
    deleteZone.remove();
    root.classList.remove('jmg-dragging');
    gesture = undefined;
  }

  function begin(tile, index, event) {
    if (event.button !== 0) return;
    const current = { id: event.pointerId, index, x: event.clientX, y: event.clientY, held: false };
    ignoreClick = false;
    gesture = current;
    if (isEditing) tile.setPointerCapture(event.pointerId);
    current.timer = setTimeout(() => {
      if (gesture !== current) return;
      haptic();
      ignoreClick = true;
      current.held = true;
      if (!isEditing) {
        preview(index);
        return;
      }
      const bounds = tile.getBoundingClientRect();
      current.ghost = tile.cloneNode(true);
      current.ghost.className = 'jmg-ghost';
      current.ghost.style.width = bounds.width + 'px';
      current.ghost.style.height = bounds.height + 'px';
      current.ghost.style.left = event.clientX + 'px';
      current.ghost.style.top = event.clientY + 'px';
      root.classList.add('jmg-dragging');
      document.body.append(deleteZone, current.ghost);
    }, 500);
  }

  function move(event) {
    if (gesture?.id !== event.pointerId) return;
    if (!gesture.held && distance(event, gesture) > 12) {
      releaseGesture();
      return;
    }
    if (!gesture.ghost) return;
    gesture.ghost.style.left = event.clientX + 'px';
    gesture.ghost.style.top = event.clientY + 'px';
    deleteZone.classList.toggle('jmg-delete-active', contains(deleteZone.getBoundingClientRect(), event));
  }

  function end(event) {
    if (gesture?.id !== event.pointerId) return;
    const { index, held, ghost } = gesture;
    const moved = distance(event, gesture) > 12;
    const remove = ghost && contains(deleteZone.getBoundingClientRect(), event);
    const target = [...root.querySelectorAll('[data-slot]')].find(node => contains(node.getBoundingClientRect(), event));
    releaseGesture();
    if (!held || !ghost) return;
    if (remove) {
      const selected = media[index];
      changed(media.filter((_, i) => i !== index));
      if (objectURLs.delete(selected.src)) URL.revokeObjectURL(selected.src);
    } else if (!moved) {
      preview(index);
    } else if (target && Number(target.dataset.slot) !== index) {
      const next = media.slice();
      const dest = Number(target.dataset.slot);
      [next[index], next[dest]] = [next[dest], next[index]];
      changed(next);
    }
  }

  function render() {
    const prior = new Map([...root.children].map(tile => [tile.dataset.media, tile.getBoundingClientRect()]));
    root.classList.toggle('jmg-editing', isEditing);
    const tiles = media.map((item, index) => {
      const title = (item.alt || strings[item.kind === 'video' ? 'video' : 'image']) + ' ' + (index + 1);
      const tile = button('jmg-tile', '', title, () => {
        if (ignoreClick) {
          ignoreClick = false;
        } else if (!isEditing) {
          preview(index);
        }
      });
      tile.dataset.media = item.id;
      tile.dataset.slot = String(index);
      if (item.kind !== 'video' || item.poster) tile.append(image(item.poster || item.src));
      else tile.append(element('span', 'jmg-film', '▶'));
      if (item.kind === 'video' && item.poster) tile.append(element('span', 'jmg-play', '▶'));
      tile.addEventListener('pointerdown', event => begin(tile, index, event));
      tile.addEventListener('pointermove', move);
      tile.addEventListener('pointerup', end);
      tile.addEventListener('pointercancel', releaseGesture);
      tile.addEventListener('contextmenu', event => event.preventDefault());
      return tile;
    });
    if (isEditing && media.length < maximumItems) tiles.push(button('jmg-tile jmg-add', '+', strings.add, offerSources));
    root.replaceChildren(...tiles);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const tile of tiles) {
        const from = prior.get(tile.dataset.media);
        if (!from) continue;
        const to = tile.getBoundingClientRect();
        if (to.left !== from.left || to.top !== from.top) {
          tile.animate([{ transform: 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px)' },
            { transform: 'translate(0, 0)' }], { duration: 200, easing: 'ease-out' });
        }
      }
    }
  }

  render();
  return {
    element: root,
    setItems(next) { releaseGesture(); media = normalized(next); render(); },
    setEditing(next) { releaseGesture(); isEditing = next; render(); },
    destroy() {
      disposed = true;
      releaseGesture();
      closePreview?.();
      if (sourceDialog?.open) sourceDialog.close();
      for (const src of objectURLs) URL.revokeObjectURL(src);
      objectURLs.clear();
      root.remove();
    },
  };
}
