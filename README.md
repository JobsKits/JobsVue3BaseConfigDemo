# JobsVue3BaseConfigDemo

独立的 [Vue 3](https://vuejs.org/) 浏览器功能实验室。桌面和手机沿用 Swift UIKit Demo 的导航方式，目录按 Vue 和浏览器实际运行的能力组织。左侧按钮打开抽屉，右侧菜单提供搜索、全部展开或收缩及设置，首页分组可独立展开。

安装或更新本工程的项目级 Agent Skills，见 [Scripts](./Scripts/README.md)。

点按首页「当前时间」进入世界时钟，原地长按松手关闭，长按拖动后吸边。可在「设置 → 悬浮时间」重新开启。

首页 Demo 按 Section 整理，每组的实际入口、路由及源文件见[Demo 分组导航](<JobsByVuePackages/Demos/src/Sections/README.md>)。

## 一、本地运行

使用 Node.js ≥22.12。GitHub Actions 固定 Node.js 26.13.1。工程使用 JavaScript、Vue 3.5.46、Vite 8.4.0，按 [package-lock.json](./package-lock.json) 安装。

~~~bash
npm ci
npm run dev
~~~

安装自动执行 [postinstall](./Scripts/Tools/Postinstall/postinstall.mjs)，核对六个私有 npm workspace 的版本、本地解析位置、入口和资源。工程可整体复制到其他目录独立安装和构建。

在项目目录上右键选择「从终端运行项目」，或直接执行 `npm run dev`。开发服务就绪后，Vite 会自动在浏览器中打开本次实际监听的 URL。终端保留运行日志，按 `Ctrl+C` 停止服务。

### <span id="websocket-chat">WebSocket 局域网互聊与巡检</span>

先运行 [websocket_chat](<../JobsBaseConfig@JobsSwiftBaseConfigDemo/Scripts/tools/【MacOS】websocket_chat.command/README.md>)，再打开网页。在首页搜索 `JobsWebSocketDemoVC` 打开「WebSocket 双向通信」。HTTP 页面会用当前网页主机名和端口 `8765` 填好聊天地址。聊天服务在另一台电脑或使用其他端口时，填写终端打印的地址。点「连接」后在页面和终端双向发送文本。离开页面会关闭当前连接，会话记录保留在当前页面内存。HTTPS 页面须使用 `wss://` 服务。

其他设备访问网页时，从工程目录运行 `npm run dev -- --host 0.0.0.0`，再用同一局域网内的设备打开开发终端显示的 Network 地址。网页开发服务与聊天服务各自运行。

已安装 Google Chrome 和 Dart 时，执行 `npm run automation` 启动网页、打开正常路由，并通过真实 `websocket_chat` 双向收发、主动断开和采集截图。步骤记录、浏览器异常、截图及子进程日志写到 `build/Automation/` 下本次运行目录。单独检出时用 `JOBS_WEBSOCKET_CHAT_TOOL` 指定 Dart 脚本路径。 [巡检脚本](./Scripts/Tools/browser-inspection.mjs)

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
| [媒体九宫格](./JobsByVuePackages/MediaGrid/README.md) | 「基础功能与导航容器」的九宫格和朋友圈共用，复用本地相机与相册底部菜单 |
| [资产与路由报告](./项目相关报告/README.md) | 每个 Demo 的接入状态、浏览器差异和验证范围 |

当前有 15 组、85 个 Web Demo 和 2 个子目录。选「数据库 → IndexedDB」可操作浏览器对象仓库、名称索引和事务。旧数据库链接会转到这个页面，符合条件的旧样例数据首次打开时导入。系统、网络和模拟业务的适用边界见 [逐路由对照](<./项目相关报告/Vue 3 路由对照表.md>)。

## 三、编译回归

~~~bash
npm test
npm run build
npm run preview
~~~

生产文件位于 `dist/`，可部署到静态 HTTP 服务的子目录。路由可直接访问，如 `#demo/JobsCountdownDemoVC`。父仓 GitHub Actions 执行安装钩子、测试、生产编译和制品检查。 [Web Demo workflow](../.github/workflows/web-demo-build.yml)

单独推送此子仓至 GitHub 的 `main`、向 `main` 提交 PR 或手动运行时，子仓 CI 会安装、执行 Node 测试并归档生产网页与构建日志。 [子仓工作流](./.github/workflows/ci.yml)
