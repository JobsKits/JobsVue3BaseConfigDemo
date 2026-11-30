# JobsVue3BaseConfigDemo

独立的 [Vue 3](https://vuejs.org/) 浏览器功能实验室。桌面用侧栏浏览目录，手机用页内分组展开。目录标题、控制器 ID 和功能对照来自 Jobs Swift UIKit Demo。

## 一、本地运行

使用 Node.js ≥22.12。GitHub Actions 固定 Node.js 26.13.1。工程使用 JavaScript、Vue 3.5.46、Vite 8.4.0，按 [package-lock.json](./package-lock.json) 安装。

~~~bash
npm ci
npm run dev
~~~

安装自动执行 [postinstall](./Tools/Postinstall/postinstall.mjs)，核对五个私有 npm workspace 的版本、本地解析位置、入口和资源。工程可整体复制到其他目录独立安装和构建。

## 二、工程结构

| 位置 | 职责 |
| --- | --- |
| [应用入口](./src/main.js) | 装配 Vue、浏览器控件与界面 |
| [应用界面](./src/App.vue) | 自适应目录、搜索、置顶、最近使用、设置和 URL 路由 |
| [目录包](./JobsByVuePackages/Catalog/src/index.js) | Swift 控制器 ID、路由层级、目录翻译和检索 |
| [界面包](./JobsByVuePackages/Shell/src/preferences.js) | 浏览器偏好、主题、语言和系统变化 |
| [Demo 包](./JobsByVuePackages/Demos/DemoScreen.vue) | 路由分发与按需加载 |
| [媒体来源菜单](./JobsByVuePackages/MediaSourceSheet/README.md) | 头像轮播复用的相册与照相底部菜单 |
| [进阶列表](./JobsByVuePackages/AdvancedList/README.md) | 可配置的消息列表／网格和编辑动作 |
| [资产与路由报告](./项目相关报告/README.md) | 每个 Demo 的接入状态、浏览器差异和验证范围 |

目录共 18 组、168 条。已迁入 116 条可操作示例、6 个子目录，另有 2 条 HTTP 方法示例受浏览器限制、44 条待移植。请以 [逐路由对照](<./项目相关报告/Vue 3 路由对照表.md>) 核对所需入口。

## 三、编译回归

~~~bash
npm test
npm run build
npm run preview
~~~

生产文件位于 `dist/`，可部署到静态 HTTP 服务的子目录。路由可直接访问，如 `#demo/JobsCountdownDemoVC`。父仓 GitHub Actions 执行安装钩子、测试、生产编译和制品检查。 [Web Demo workflow](../.github/workflows/web-demo-build.yml)
