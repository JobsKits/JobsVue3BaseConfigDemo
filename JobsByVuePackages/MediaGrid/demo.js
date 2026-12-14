import { createMediaGrid } from './index.js';

function create(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function action(text, handler, className = '') {
  const button = create('button', className, text);
  button.type = 'button';
  button.addEventListener('click', handler);
  return button;
}

export function mountGridDemo(host, { t, assets, requestSource }) {
  const editing = create('input');
  editing.type = 'checkbox';
  editing.checked = true;
  const label = create('label', 'jmg-mode');
  label.append(editing, document.createTextNode(t('编辑模式')));
  const grid = createMediaGrid({
    items: assets,
    editing: true,
    words: localWords(t),
    requestSource,
  });
  editing.addEventListener('change', () => grid.setEditing(editing.checked));
  host.append(label, grid.element);
  return () => grid.destroy();
}

function localWords(t) {
  return {
    add: t('添加资源'), close: t('关闭'), camera: t('相机'), gallery: t('相册'),
    cancel: t('取消'), remove: t('拖动到此处进行删除'), mute: t('开启声音'),
    unmute: t('关闭声音'), image: t('查看图片'), video: t('播放视频'), preview: t('媒体预览'),
  };
}

const posts = [
  { author: '林遥', time: '10:09', text: '周末和朋友见面，沿着河走了一段，给这一天留了一组照片和短片。路过街角的小店，点了一杯热咖啡，又坐下来聊了很久。天快黑时，我们约好下次一起去看海。' },
  { author: 'Alex', time: '10:07', text: '' },
  { author: '周远', time: '10:05', text: '终于读完借来的书。合上书的时候，想起了很久没见的朋友。' },
];

export function mountMomentsDemo(host, { t, assets }) {
  const feed = create('div', 'jmg-feed');
  const actions = new AbortController();
  const grids = [];
  let opened;
  function dismiss() {
    if (!opened) return;
    opened.menu.hidden = true;
    opened.trigger.setAttribute('aria-expanded', 'false');
    opened = undefined;
  }
  document.addEventListener('pointerdown', event => {
    if (opened && !opened.footer.contains(event.target)) dismiss();
  }, { signal: actions.signal });
  document.addEventListener('scroll', dismiss, { signal: actions.signal, capture: true, passive: true });
  host.append(feed);
  for (const [i, post] of posts.entries()) {
    const card = create('article', 'jmg-post');
    const avatar = create('span', 'jmg-avatar', Array.from(post.author)[0]);
    avatar.setAttribute('aria-hidden', 'true');
    const content = create('div', 'jmg-post-content');
    content.append(create('strong', 'jmg-author', post.author));
    if (post.text) {
      const body = create('div', 'jmg-copy');
      const text = create('p', i === 0 ? 'jmg-excerpt' : '', post.text);
      body.append(text);
      if (i === 0) {
        const toggle = action('…' + t('显示'), () => {
          const collapsed = text.classList.toggle('jmg-excerpt');
          toggle.textContent = collapsed ? '…' + t('显示') : t('收起');
          toggle.setAttribute('aria-expanded', String(!collapsed));
        }, 'jmg-expand');
        toggle.setAttribute('aria-expanded', 'false');
        body.append(toggle);
      }
      content.append(body);
    }

    const grid = createMediaGrid({
      items: i === 0 ? assets : i === 1 ? assets.filter(item => item.kind === 'image') : [],
      words: localWords(t),
    });
    grids.push(grid);
    if (i !== 2) content.append(grid.element);
    const footer = create('div', 'jmg-post-footer');
    const composer = create('form', 'jmg-composer');
    composer.hidden = true;
    const input = create('input');
    input.placeholder = t('写一条评论');
    input.maxLength = 300;
    input.enterKeyHint = 'send';
    input.setAttribute('aria-label', input.placeholder);
    const send = create('button', '', t('发送'));
    send.type = 'submit';
    const comments = create('div', 'jmg-comments');
    composer.addEventListener('submit', event => {
      event.preventDefault();
      const body = input.value.trim();
      if (!body) return;
      comments.append(create('p', '', t('我') + '：' + body));
      input.value = '';
      composer.hidden = true;
    });
    composer.append(input, send);
    const menu = create('div', 'jmg-post-actions');
    menu.hidden = true;
    let liked = false;
    const initialCount = i === 0 ? 2 : 0;
    function updateLike() {
      const count = initialCount + Number(liked);
      heart.textContent = liked ? '♥' : '♡';
      title.textContent = t(liked ? '取消' : '点赞') + (count ? ' ' + count : '');
      like.setAttribute('aria-pressed', String(liked));
    }
    const like = action('', () => {
      liked = !liked;
      updateLike();
      dismiss();
    });
    const heart = create('span', 'jmg-heart');
    heart.setAttribute('aria-hidden', 'true');
    const title = create('span');
    like.append(heart, title);
    updateLike();
    const comment = action('', () => {
      dismiss();
      composer.hidden = false;
      input.focus();
    });
    const bubble = create('span', 'jmg-bubble', '▱');
    bubble.setAttribute('aria-hidden', 'true');
    comment.append(bubble, document.createTextNode(t('评论')));
    menu.append(like, comment);
    const more = action('⋯', () => {
      const show = menu.hidden;
      dismiss();
      if (!show) return;
      menu.hidden = false;
      more.setAttribute('aria-expanded', 'true');
      opened = { menu, trigger: more, footer };
    }, 'jmg-more');
    more.setAttribute('aria-label', t('更多操作'));
    more.setAttribute('aria-expanded', 'false');
    footer.append(create('time', '', post.time), menu, more);
    content.append(footer, comments, composer);
    card.append(avatar, content);
    feed.append(card);
  }
  return () => {
    dismiss();
    actions.abort();
    grids.forEach(grid => grid.destroy());
  };
}
