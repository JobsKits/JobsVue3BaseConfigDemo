# @jobs-vue/media-grid

![Jobs出品，必属精品](https://picsum.photos/1500/400)

---

## 🔥 <span id="前言">前言</span>

项目内随源码分发的私有包。打开「基础功能与导航容器」可分别测试「九宫格」和「朋友圈」。两个 Demo 使用当前工程的开屏视频。 [Vue 3 页面](../Demos/src/Sections/basic-navigation/MediaGridDemo.vue)

## 一、<span id="setup">接入方式</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

~~~js
import { createMediaGrid } from '@jobs-vue/media-grid';
import '@jobs-vue/media-grid/style.css';

export function mountMediaEditor(host, items, onChange) {
  const grid = createMediaGrid({ items, editing: true, onChange });
  host.append(grid.element);
  return () => grid.destroy();
}
~~~

图片、GIF 和视频用 `{ id, src, kind, poster?, alt? }` 表示，`kind` 取 `image`、`animated` 或 `video`。`setItems` 更新列表，`setEditing` 切换模式，`onChange` 接收编辑结果，`requestSource(pick)` 可接入应用菜单。离页调用 `destroy()`，关闭媒体预览并释放对象 URL。

## 二、<span id="behavior">交互和平台限制</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- 三列显示，最多 9 项。编辑时末尾显示添加格，长按换位或拖入垃圾桶删除。只读模式通过点按或长按打开黑底预览，支持横滑、指示器、图片缩放、拖动退出和视频静音切换。预览初始为静音。
- 浏览器相机由系统文件选择器提供。手机是否直接打开相机、能否震动和能否解码视频由设备与浏览器决定。需要长期保存时由宿主管理文件，网格临时对象 URL 仅在当前实例存活期间有效。

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
