# <span id="前言">JobsVue3BaseConfigDemo</span>

[![platform · Web](https://img.shields.io/badge/platform-Web-0369a1)](./package.json)
[![Vue](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsVue3BaseConfigDemo/main/package.json&query=%24.dependencies.vue&label=Vue&color=0f766e&logo=vuedotjs&logoColor=white)](./package.json)
[![Vite](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsVue3BaseConfigDemo/main/package.json&query=%24.devDependencies.vite&label=Vite&color=6554b9&logo=vite&logoColor=white)](./package.json)
[![Node.js](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsVue3BaseConfigDemo/main/package.json&query=%24.engines.node&label=Node.js&color=32733c&logo=nodedotjs&logoColor=white)](./package.json)
[![CI · main](https://img.shields.io/github/actions/workflow/status/JobsKits/JobsVue3BaseConfigDemo/ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white)](https://github.com/JobsKits/JobsVue3BaseConfigDemo/actions/workflows/ci.yml?query=branch%3Amain)<br>
[![GitHub Stars](https://img.shields.io/github/stars/JobsKits/JobsVue3BaseConfigDemo?style=flat&logo=github&logoColor=white&color=a66c00)](https://github.com/JobsKits/JobsVue3BaseConfigDemo)
[![GitHub Forks](https://img.shields.io/github/forks/JobsKits/JobsVue3BaseConfigDemo?style=flat&color=2563a9)](https://github.com/JobsKits/JobsVue3BaseConfigDemo/forks)
[![未关闭的 Issue](https://img.shields.io/github/issues/JobsKits/JobsVue3BaseConfigDemo?color=c05621)](https://github.com/JobsKits/JobsVue3BaseConfigDemo/issues)
[![开放的 PR](https://img.shields.io/github/issues-pr/JobsKits/JobsVue3BaseConfigDemo?label=PRs&color=6554b9)](https://github.com/JobsKits/JobsVue3BaseConfigDemo/pulls)
[![最近提交](https://img.shields.io/github/last-commit/JobsKits/JobsVue3BaseConfigDemo?color=b43671)](https://github.com/JobsKits/JobsVue3BaseConfigDemo/commits/main/)
[![GitHub 按代码字节统计的主要语言占比](https://img.shields.io/github/languages/top/JobsKits/JobsVue3BaseConfigDemo?color=0f766e)](https://github.com/JobsKits/JobsVue3BaseConfigDemo)
[![GitHub 统计的代码大小](https://img.shields.io/github/languages/code-size/JobsKits/JobsVue3BaseConfigDemo?color=0369a1)](https://github.com/JobsKits/JobsVue3BaseConfigDemo/tree/main)

![Jobs出品，必属精品](https://picsum.photos/1500/400)

[toc]

独立的 [**Vue 3**](https://vuejs.org/) 浏览器功能实验室。桌面和手机沿用 <u>[**Swift**](https://www.swift.org/)</u> [**UIKit**](https://developer.apple.com/documentation/uikit) Demo 的导航方式，目录按 [**Vue**](https://vuejs.org/) 和浏览器实际运行的能力组织。左侧按钮打开抽屉，右侧菜单提供搜索、全部展开或收缩及设置，首页分组可独立展开。

安装或更新本工程的项目级 Agent Skills，见 [Scripts](./Scripts/README.md)。

点按首页「当前时间」进入世界时钟，原地长按松手关闭，长按拖动后吸边。可在「设置 → 悬浮时间」重新开启。

首页 Demo 按 Section 整理，每组的实际入口、路由及源文件见[Demo 分组导航](<JobsByVuePackages/Demos/src/Sections/README.md>)。

## 一、本地运行 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

使用 [**Node.js**](https://nodejs.org) ≥22.12。[**GitHub Actions**](https://docs.github.com/en/actions) 固定 [**Node.js**](https://nodejs.org) 26.13.1。工程使用 [**JavaScript**](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript)、[**Vue**](https://vuejs.org/) 3.5.46、[**Vite**](https://vite.dev/) 8.4.0，按 [package-lock.json](./package-lock.json) 安装。

~~~bash
npm ci
npm run dev
~~~

安装自动执行 [postinstall](./Scripts/Tools/Postinstall/postinstall.mjs)，核对六个私有 [**npm**](https://www.npmjs.com/) workspace 的版本、本地解析位置、入口和资源。工程可整体复制到其他目录独立安装和构建。

在项目目录上右键选择「从终端运行项目」，或直接执行 `npm run dev`。开发服务就绪后，[**Vite**](https://vite.dev/) 会自动在浏览器中打开本次实际监听的 URL。终端保留运行日志，按 `Ctrl+C` 停止服务。

### <span id="jobs-mobile-db">JobsMobileDB 消息演示</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

[**npm**](https://www.npmjs.com/) 根据[依赖声明](./package.json)安装[本地包](./Packages/JobsMobileDB/package.json)。[**Vite**](https://vite.dev/) 在[构建配置](./vite.config.js)加载插件，页面用 `loadDemo()` 打开同版演示模块。

首页「数据库 → JobsMobileDB」直达[演示页](./JobsByVuePackages/Demos/src/Sections/database/MobileDB.vue)。使用 `0.1.0-dev` 的 [**SQLite**](https://www.sqlite.org/) 3.53.0 明文样例，默认账号 A。点「生成 1,000 条」和「离线发送」，重新打开后应有 1,001 条消息，其中 1 条待发。点「确认两次」后再重开，应只看到 1 条已发送，待发为零。每页 50 条，可切换到独立账号 B，验证失败事务回滚。重置需确认，只清空当前账号的样例。压测在独立库中写入 10,000 条。

通过 [**HTTPS**](https://developer.mozilla.org/zh-CN/docs/Glossary/HTTPS) 或 `localhost` 打开。浏览器须支持 [**WebAssembly**](https://webassembly.org/) [**JSPI**](https://v8.dev/blog/jspi)、[**Web Locks**](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API) 和 [**OPFS**](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system)。[演示逻辑](./Packages/JobsMobileDB/Assets/Demo.mjs)按需启动同源 [**Worker**](https://developer.mozilla.org/en-US/docs/Web/API/Worker)，参见[通信实现](./Packages/JobsMobileDB/Assets/Worker.mjs)，操作完成后关闭库。静态服务须按 `text/javascript` 与 `application/wasm` 提供 `.mjs`、`.wasm`。清除站点存储会删除样例。

安装 [**Google Chrome**](https://www.google.com/chrome/)，运行 `npm run build` 后执行 `node Scripts/Tools/jobs-mobile-db.mjs`。脚本从首页开始，使用临时浏览器配置核对重载、翻页、账号隔离与重置。查看[操作记录](./项目相关报告/JobsMobileDB/Chrome.json)、[实屏截图](./项目相关报告/JobsMobileDB/Chrome.png)、[核心源码包](./项目相关报告/JobsMobileDB/Source.tar.gz)和[许可](./项目相关报告/JobsMobileDB/LICENSE)。

### <span id="websocket-chat">[**WebSocket**](https://developer.mozilla.org/zh-CN/docs/Web/API/WebSocket) 局域网互聊与巡检</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

先运行 [websocket_chat](<../JobsBaseConfig@JobsSwiftBaseConfigDemo/Scripts/tools/【MacOS】websocket_chat.command/README.md>)，再打开网页。在首页搜索 `JobsWebSocketDemoVC` 打开「[**WebSocket**](https://developer.mozilla.org/zh-CN/docs/Web/API/WebSocket) 双向通信」。[**HTTP**](https://developer.mozilla.org/zh-CN/docs/Web/HTTP) 页面会用当前网页主机名和端口 `8765` 填好聊天地址。聊天服务在另一台电脑或使用其他端口时，填写终端打印的地址。点「连接」后在页面和终端双向发送文本。离开页面会关闭当前连接，会话记录保留在当前页面内存。[**HTTPS**](https://developer.mozilla.org/zh-CN/docs/Glossary/HTTPS) 页面须使用 `wss://` 服务。

其他设备访问网页时，从工程目录运行 `npm run dev -- --host 0.0.0.0`，再用同一局域网内的设备打开开发终端显示的 Network 地址。网页开发服务与聊天服务各自运行。

已安装 [**Google Chrome**](https://www.google.com/chrome/) 和 [**Dart**](https://dart.dev) 时，执行 `npm run automation` 启动网页、打开正常路由，并通过真实 `websocket_chat` 双向收发、主动断开和采集截图。步骤记录、浏览器异常、截图及子进程日志写到 `build/Automation/` 下本次运行目录。单独检出时用 `JOBS_WEBSOCKET_CHAT_TOOL` 指定 [**Dart**](https://dart.dev) 脚本路径。 [巡检脚本](./Scripts/Tools/browser-inspection.mjs)

## 二、工程结构 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| 位置 | 职责 |
| --- | --- |
| [应用入口](./src/main.js) | 装配 [**Vue**](https://vuejs.org/)、浏览器控件与界面 |
| [应用界面](./src/App.vue) | 自适应目录、搜索、置顶、最近使用、设置和 URL 路由 |
| [目录包](./JobsByVuePackages/Catalog/src/index.js) | Web 目录、旧链接兼容、目录翻译和检索 |
| [界面包](./JobsByVuePackages/Shell/src/preferences.js) | 浏览器偏好、主题、语言和系统变化 |
| [Demo 包](./JobsByVuePackages/Demos/DemoScreen.vue) | 路由分发与按需加载 |
| [媒体来源菜单](./JobsByVuePackages/MediaSourceSheet/README.md) | 头像轮播复用的相册与照相底部菜单 |
| [进阶列表](./JobsByVuePackages/AdvancedList/README.md) | 可配置的消息列表／网格和编辑动作 |
| [媒体九宫格](./JobsByVuePackages/MediaGrid/README.md) | 「基础功能与导航容器」的九宫格和朋友圈共用，复用本地相机与相册底部菜单 |
| [资产与路由报告](./项目相关报告/README.md) | 每个 Demo 的接入状态、浏览器差异和验证范围 |

当前有 15 组、86 个 Web Demo 和 2 个子目录。选「数据库 → [**IndexedDB**](https://developer.mozilla.org/zh-CN/docs/Web/API/IndexedDB_API)」可操作浏览器对象仓库、名称索引和事务。旧数据库链接会转到这个页面，符合条件的旧样例数据首次打开时导入。系统、网络和模拟业务的适用边界见 [逐路由对照](<./项目相关报告/Vue 3 路由对照表.md>)。

## 三、编译回归 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

~~~bash
npm test
npm run build
npm run preview
~~~

生产文件位于 `dist/`，可部署到静态 [**HTTP**](https://developer.mozilla.org/zh-CN/docs/Web/HTTP) 服务的子目录。路由可直接访问，如 `#demo/JobsCountdownDemoVC`。父仓 [**GitHub Actions**](https://docs.github.com/en/actions) 执行安装钩子、测试、生产编译和制品检查。 [Web Demo workflow](../.github/workflows/web-demo-build.yml)

单独推送此子仓至 [**GitHub**](https://github.com) 的 `main`、向 `main` 提交 PR 或手动运行时，子仓 CI 会安装、执行 [**Node**](https://nodejs.org) 测试并归档生产网页与构建日志。 [子仓工作流](./.github/workflows/ci.yml)

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
