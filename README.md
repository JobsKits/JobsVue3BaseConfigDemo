# JobsVue3BaseConfigDemo

独立的 [Vue 3](https://vuejs.org/) 浏览器功能实验室。桌面和手机沿用 Swift UIKit Demo 的导航方式，目录按 Vue 和浏览器实际运行的能力组织。左侧按钮打开抽屉，右侧菜单提供搜索、全部展开或收缩及设置，首页分组可独立展开。

## 一、本地运行

使用 Node.js ≥22.12。GitHub Actions 固定 Node.js 26.13.1。工程使用 JavaScript、Vue 3.5.46、Vite 8.4.0，按 [package-lock.json](./package-lock.json) 安装。

~~~bash
npm ci
npm run dev
~~~

安装自动执行 [postinstall](./Tools/Postinstall/postinstall.mjs)，核对五个私有 npm workspace 的版本、本地解析位置、入口和资源。工程可整体复制到其他目录独立安装和构建。

在项目目录上右键选择「从终端运行项目」，或直接执行 `npm run dev`。开发服务就绪后，Vite 会自动在浏览器中打开本次实际监听的 URL。终端保留运行日志，按 `Ctrl+C` 停止服务。

## 二、工程结构

| 位置 | 职责 |
| --- | --- |
| [应用入口](./src/main.js) | 装配 Vue、浏览器控件与界面 |
| [应用界面](./src/App.vue) | 自适应目录、搜索、置顶、最近使用、设置和 URL 路由 |
| [目录包](./JobsByVuePackages/Catalog/src/index.js) | Web 目录、旧链接兼容、目录翻译和检索 |
| [界面包](./JobsByVuePackages/Shell/src/preferences.js) | 浏览器偏好、主题、语言和系统变化 |
| [Demo 包](./JobsByVuePackages/Demos/DemoScreen.vue) | 路由分发与按需加载 |
| [媒体来源菜单](./JobsByVuePackages/MediaSourceSheet/README.md) | 头像轮播复用的相册与照相底部菜单 |
| [进阶列表](./JobsByVuePackages/AdvancedList/README.md) | 可配置的消息列表／网格和编辑动作 |
| [资产与路由报告](./项目相关报告/README.md) | 每个 Demo 的接入状态、浏览器差异和验证范围 |

当前有 14 组、83 个 Web Demo 和 2 个子目录。选「数据库 → IndexedDB」可操作浏览器对象仓库、名称索引和事务。旧数据库链接会转到这个页面，符合条件的旧样例数据首次打开时导入。系统、网络和模拟业务的适用边界见 [逐路由对照](<./项目相关报告/Vue 3 路由对照表.md>)。

## 三、编译回归

~~~bash
npm test
npm run build
npm run preview
~~~

生产文件位于 `dist/`，可部署到静态 HTTP 服务的子目录。路由可直接访问，如 `#demo/JobsCountdownDemoVC`。父仓 GitHub Actions 执行安装钩子、测试、生产编译和制品检查。 [Web Demo workflow](../.github/workflows/web-demo-build.yml)
