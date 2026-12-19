# **Web**@[**Vue 3**](https://vuejs.org/)<font color=red>靶场项目</font>蓝皮书📘

[![platform · Web](https://img.shields.io/badge/platform-Web-0369a1)](./package.json) [![Vue](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsVue3BaseConfigDemo/main/package.json&query=%24.dependencies.vue&label=Vue&color=0f766e&logo=vuedotjs&logoColor=white)](./package.json) [![Vite](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsVue3BaseConfigDemo/main/package.json&query=%24.devDependencies.vite&label=Vite&color=6554b9&logo=vite&logoColor=white)](./package.json) [![Node.js](https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/JobsKits/JobsVue3BaseConfigDemo/main/package.json&query=%24.engines.node&label=Node.js&color=32733c&logo=nodedotjs&logoColor=white)](./package.json) [![CI · main](https://img.shields.io/github/actions/workflow/status/JobsKits/JobsVue3BaseConfigDemo/ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white)](https://github.com/JobsKits/JobsVue3BaseConfigDemo/actions/workflows/ci.yml?query=branch%3Amain) [![GitHub Stars](https://img.shields.io/github/stars/JobsKits/JobsVue3BaseConfigDemo?style=flat&logo=github&logoColor=white&color=a66c00)](https://github.com/JobsKits/JobsVue3BaseConfigDemo) [![GitHub Forks](https://img.shields.io/github/forks/JobsKits/JobsVue3BaseConfigDemo?style=flat&color=2563a9)](https://github.com/JobsKits/JobsVue3BaseConfigDemo/forks) [![未关闭的 Issue](https://img.shields.io/github/issues/JobsKits/JobsVue3BaseConfigDemo?color=c05621)](https://github.com/JobsKits/JobsVue3BaseConfigDemo/issues) [![开放的 PR](https://img.shields.io/github/issues-pr/JobsKits/JobsVue3BaseConfigDemo?label=PRs&color=6554b9)](https://github.com/JobsKits/JobsVue3BaseConfigDemo/pulls) [![最近提交](https://img.shields.io/github/last-commit/JobsKits/JobsVue3BaseConfigDemo?color=b43671)](https://github.com/JobsKits/JobsVue3BaseConfigDemo/commits/main/) [![GitHub 按代码字节统计的主要语言占比](https://img.shields.io/github/languages/top/JobsKits/JobsVue3BaseConfigDemo?color=0f766e)](https://github.com/JobsKits/JobsVue3BaseConfigDemo) [![GitHub 统计的代码大小](https://img.shields.io/github/languages/code-size/JobsKits/JobsVue3BaseConfigDemo?color=0369a1)](https://github.com/JobsKits/JobsVue3BaseConfigDemo/tree/main)

![Jobs出品，必属精品](https://picsum.photos/1500/400)

<!-- jobs-toc:start -->
<!-- jobs-toc:source {"v":2,"token":"[toc]"} -->
<details>
<summary>📚 目录（点击展开 / 收起）</summary>

- [🔥 前言](#%E5%89%8D%E8%A8%80)
- [一、功能实验室导览](#demo-guide)
  - [1.1、模块与路由](#architecture)
  - [1.2、从旧书签到可用页面](#example-flow)
- [二、本地运行](#getting-started)
  - [2.1、JobsMobileDB 消息演示](#jobs-mobile-db)
  - [2.2、WebSocket 局域网互聊与巡检](#websocket-chat)
- [三、编译回归](#jobs-toc-heading-8)
- [四、持续集成 GitHub Actions](#github-actions)
- [五、项目规模与依赖](#inventory)
  - [5.1、源码构成](#code-size)
  - [5.2、直接依赖](#dependencies)
- [六、父仓定位与开发工具](#repository)
  - [ScriptsByAI.command](#jobs-toc-heading-14)

</details>
<!-- jobs-toc:end -->

---

## 🔥 <span id="前言">前言</span>

打开 `JobsVue3BaseConfigDemo`，在右上角搜索「联系人字母索引」可以直接试右侧字母定位。再试「下拉头像为轮播图」和「图文发帖编辑与草稿存取」，前者展示拖动、切换媒体和播放状态，后者展示编辑中断后如何恢复内容。想把其中一个实验放进自己的项目，可以从[示例分发](./JobsByVuePackages/Demos/DemoScreen.vue)沿路找到组件和依赖。

独立的 [**Vue 3**](https://vuejs.org/) 浏览器功能实验室。桌面和手机沿用 <u>[**Swift**](https://www.swift.org/)</u> [**UIKit**](https://developer.apple.com/documentation/uikit) Demo 的导航方式，目录按 [**Vue**](https://vuejs.org/) 和浏览器实际运行的能力组织。左侧按钮打开抽屉，右侧菜单提供搜索、全部展开或收缩及设置，首页分组可独立展开。

点按首页「当前时间」进入世界时钟，原地长按松手关闭，长按拖动后吸边。可在「设置 → 悬浮时间」重新开启。

首页 Demo 按 Section 整理，每组的实际入口、路由及源文件见[Demo 分组导航](<./JobsByVuePackages/Demos/src/Sections/README.md>)。

本项目由 Jobs 维护，面向需要对照各端实现、复用组件和测试交互的开发者。[本地运行](#getting-started) · [持续集成与制品](#github-actions) · [项目规模](#inventory) · [父仓与脚本](#repository)

## 一、<span id="demo-guide">功能实验室导览</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

首次进入默认展示本地图片开屏，可跳过。首页默认只展开第一组，长按或左滑功能行可置顶，再次取消后条目回到原组。分组支持拖动和键盘移动，「其他」保留在末尾。搜索支持分组名、译名、技术说明与 ID，取消搜索可回到原来的列表位置。

| 入口 | 建议操作 | 源码与边界 |
| --- | --- | --- |
| 微应用与容器技术学习 | 在嵌入页互发消息，切换账号，分别保存草稿，查看离线页面 | [ContainerLab](./JobsByVuePackages/Demos/src/Sections/micro-apps/ContainerLab.vue) 使用网页能力。离线服务依赖浏览器运行环境 |
| 数据库 | 按名称查找记录，编辑后刷新。再比较 [JobsMobileDB](#jobs-mobile-db) 的离线发送与重开 | [BrowserDatabase](./JobsByVuePackages/Demos/src/Sections/database/BrowserDatabase.vue) 使用对象仓库和索引，[数据层](./JobsByVuePackages/Demos/src/Sections/database/browser-database.js)处理事务和旧样例迁移 |
| 基础功能与导航容器、常见功能页面 | 编辑九宫格，在朋友圈只读浏览，打开消息切换列表和网格，试发帖草稿、个人资料及双风格登录 | [媒体页](./JobsByVuePackages/Demos/src/Sections/basic-navigation/MediaGridDemo.vue)与[业务页](./JobsByVuePackages/Demos/src/Sections/shared/BusinessLab.vue)复用[媒体来源菜单](./JobsByVuePackages/MediaSourceSheet/README.md)、[媒体九宫格](./JobsByVuePackages/MediaGrid/README.md)和[进阶列表](./JobsByVuePackages/AdvancedList/README.md)。表单使用演示数据 |
| 计时与进度、炫技特效、页面转场与抽屉 | 对照单个倒计时与列表独立计时，拖动卡片，再切换抽屉方向与跟随方式 | [计时](./JobsByVuePackages/Demos/src/Sections/timers/Timers.vue) · [交互与转场](./JobsByVuePackages/Demos/src/Sections/shared/MoreControls.vue) |
| Web 界面与表单、实用工具集、文本标签 | 试手写板离开确认、空数据列表、固定首列表格、验证码与旋转文字 | [输入](./JobsByVuePackages/Demos/src/Sections/shared/InputLabs.vue) · [共享控件](./JobsByVuePackages/Demos/src/Sections/shared/README.md) |
| 网络请求、Web 组件与异步 | 在子目录对照实际联网与本地响应，查看不同请求方法，执行[局域网互聊](#websocket-chat) | [NetworkLab](./JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) 中的外部请求受网络及跨域策略约束 |
| 浏览器与设备能力、富文本与普通文本、其他 | 复制文字、预览富文本、压缩与解压，比较解码结果 | [实验映射](./JobsByVuePackages/Demos/src/index.js)可按 ID 查实现类型。剪贴板取决于浏览器授权 |

[设置](./src/DemoSettings.vue)可调整主题、语言、开屏内容、抽屉和底部导航。默认主题与语言跟随系统，从实验返回时收起分组并回到顶部。关闭收缩后保留原分组和位置。[偏好模块](./JobsByVuePackages/Shell/src/preferences.js)在当前站点的 `localStorage` 使用 `jobs.vue.preferences.v1`，最多保留 20 条搜索历史、30 条最近访问。禁用持久化时，当前会话仍可修改设置。

### 1.1、<span id="architecture">模块与路由</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

[应用入口](./src/main.js)加载 Vue 和浏览器控件。[原始目录](./JobsByVuePackages/Catalog/src/catalog.js)保存对照信息。[浏览器目录](./JobsByVuePackages/Catalog/src/index.js)过滤不可用条目，补入数据库和九宫格等网页入口。[App.vue](./src/App.vue)负责首页、检索和地址栏状态，[DemoScreen.vue](./JobsByVuePackages/Demos/DemoScreen.vue)按 `demoRoutes` 异步加载组件。

```mermaid
flowchart TD
    A["src/main.js"] --> B["src/App.vue"]
    B --> C["Catalog · index.js"]
    C --> D["catalog.js 与 web-availability.js"]
    B --> E["Shell · preferences.js"]
    E --> F["浏览器存储与系统外观"]
    B --> G["Demos · DemoScreen.vue"]
    G --> H["Sections 组件与本地工作区"]
    H --> I["浏览器 API / 外部网络"]
```

### 1.2、<span id="example-flow">从旧书签到可用页面</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

试着把地址末尾改成 `#demo/FMDBDemoVC`。[兼容表](./JobsByVuePackages/Catalog/src/web-availability.js)把该旧 ID 指向 `IndexedDBDemo`。选「数据库 → [**IndexedDB**](https://developer.mozilla.org/zh-CN/docs/Web/API/IndexedDB_API)」可操作浏览器对象仓库、名称索引和事务。首次打开会导入符合条件的旧样例数据。新增入口后用 [工作区测试](./Tests/workspaces.test.js)核对可用页面、子目录、兼容映射和已停用的原生条目。

```mermaid
flowchart TD
    A["首页、最近使用或旧书签"] --> B["App.vue 解析目标 ID"]
    B --> C["web-availability.js 处理兼容映射"]
    C --> D{"运行目录中的目标"}
    D -->|子目录| E["展示子项"]
    E --> B
    D -->|实验| F["DemoScreen.vue 加载对应组件"]
    D -->|仅原生| G["不列入可运行目录"]
    F --> H["保存最近使用"]
```

## 二、<span id="getting-started">本地运行</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

- **运行环境**　[**Node.js**](https://nodejs.org) 22.12 或以上，[**GitHub Actions**](https://docs.github.com/actions) 使用 26.13.1。
- **前端框架**　[**JavaScript**](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript) 和 [**Vue**](https://vuejs.org/) 3.5.46。
- **构建工具**　[**Vite**](https://vite.dev/) 8.4.0，依赖版本由 [package-lock.json](./package-lock.json) 固定。

~~~bash
npm ci
npm run dev
~~~

安装自动执行 [postinstall](./Scripts/Tools/Postinstall/postinstall.mjs)，核对六个私有 [**npm**](https://www.npmjs.com/) workspace 的版本、本地解析位置、入口和资源。工程可整体复制到其他目录独立安装和构建。

在项目目录上右键选择「从终端运行项目」，或直接执行 `npm run dev`。开发服务就绪后，[**Vite**](https://vite.dev/) 会自动在浏览器中打开本次实际监听的 URL。终端保留运行日志，按 `Ctrl+C` 停止服务。

### 2.1、<span id="jobs-mobile-db">JobsMobileDB 消息演示</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

[**npm**](https://www.npmjs.com/) 根据[依赖声明](./package.json)安装[本地包](./Packages/JobsMobileDB/package.json)。[**Vite**](https://vite.dev/) 在[构建配置](./vite.config.js)加载插件，页面用 `loadDemo()` 打开同版演示模块。

首页「数据库 → JobsMobileDB」直达[演示页](./JobsByVuePackages/Demos/src/Sections/database/MobileDB.vue)。使用 `0.1.0-dev` 的 [**SQLite**](https://www.sqlite.org/) 3.53.0 明文样例，默认账号 A。点「生成 1,000 条」和「离线发送」，重新打开后应有 1,001 条消息，其中 1 条待发。点「确认两次」后再重开，应只看到 1 条已发送，待发为零。每页 50 条，可切换到独立账号 B，验证失败事务回滚。重置需确认，只清空当前账号的样例。压测在独立库中写入 10,000 条。

通过 [**HTTPS**](https://developer.mozilla.org/zh-CN/docs/Glossary/HTTPS) 或 `localhost` 打开。浏览器须支持 [**WebAssembly**](https://webassembly.org/) [**JSPI**](https://v8.dev/blog/jspi)、[**Web Locks**](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API) 和 [**OPFS**](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system)。[演示逻辑](./Packages/JobsMobileDB/Assets/Demo.mjs)按需启动同源 [**Worker**](https://developer.mozilla.org/en-US/docs/Web/API/Worker)，参见[通信实现](./Packages/JobsMobileDB/Assets/Worker.mjs)，操作完成后关闭库。静态服务须按 `text/javascript` 与 `application/wasm` 提供 `.mjs`、`.wasm`。清除站点存储会删除样例。

安装 [**Google Chrome**](https://www.google.com/chrome/)，运行 `npm run build` 后执行 `node Scripts/Tools/jobs-mobile-db.mjs`。脚本从首页开始，使用临时浏览器配置核对重载、翻页、账号隔离与重置。查看[操作记录](./项目相关报告/JobsMobileDB/Chrome.json)、[实屏截图](./项目相关报告/JobsMobileDB/Chrome.png)、[核心源码包](./项目相关报告/JobsMobileDB/Source.tar.gz)和[许可](./项目相关报告/JobsMobileDB/LICENSE)。

### 2.2、<span id="websocket-chat">[**WebSocket**](https://developer.mozilla.org/zh-CN/docs/Web/API/WebSocket) 局域网互聊与巡检</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

先运行 [websocket_chat](https://github.com/JobsKits/JobsSwiftBaseConfigDemo/blob/main/Scripts/tools/【MacOS】websocket_chat.command/README.md)，再打开网页。在首页搜索 `JobsWebSocketDemoVC` 打开「[**WebSocket**](https://developer.mozilla.org/zh-CN/docs/Web/API/WebSocket) 双向通信」。[**HTTP**](https://developer.mozilla.org/zh-CN/docs/Web/HTTP) 页面会用当前网页主机名和端口 `8765` 填好聊天地址。聊天服务在另一台电脑或使用其他端口时，填写终端打印的地址。点「连接」后在页面和终端双向发送文本。离开页面会关闭当前连接，会话记录保留在当前页面内存。[**HTTPS**](https://developer.mozilla.org/zh-CN/docs/Glossary/HTTPS) 页面须使用 `wss://` 服务。

其他设备访问网页时，从工程目录运行 `npm run dev -- --host 0.0.0.0`，再用同一局域网内的设备打开开发终端显示的 Network 地址。网页开发服务与聊天服务各自运行。

已安装 [**Google Chrome**](https://www.google.com/chrome/) 和 [**Dart**](https://dart.dev) 时，执行 `npm run automation` 启动网页、打开正常路由，并通过真实 `websocket_chat` 双向收发、主动断开和采集截图。步骤记录、浏览器异常、截图及子进程日志写到 `build/Automation/` 下本次运行目录。单独检出时用 `JOBS_WEBSOCKET_CHAT_TOOL` 指定 [**Dart**](https://dart.dev) 脚本路径。 [巡检脚本](./Scripts/Tools/browser-inspection.mjs)

## <span id="jobs-toc-heading-8" data-jobs-toc="v2">三、编译回归 <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a></span><!-- jobs-toc:heading-end -->

~~~bash
npm test
npm run build
npm run preview
~~~

生产文件位于 `dist/`，可部署到静态 [**HTTP**](https://developer.mozilla.org/zh-CN/docs/Web/HTTP) 服务的子目录。路由可直接访问，如 `#demo/JobsCountdownDemoVC`。

## 四、<span id="github-actions">持续集成 [**GitHub Actions**](https://docs.github.com/actions)</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

[Vue 3 Demo CI](./.github/workflows/ci.yml) · [查看运行记录与下载制品](https://github.com/JobsKits/JobsVue3BaseConfigDemo/actions/workflows/ci.yml)

推送到 `main`、向 `main` 发起拉取请求或手动运行时，子仓在 `ubuntu-24.04` 上使用 [**Node.js**](https://nodejs.org) 26.13.1。没有路径过滤，只改文档也会触发。同一工作流、同一引用的新运行会取消进行中的旧运行。

| 阶段 | 检查与输出 |
| --- | --- |
| 安装 | `npm ci --no-audit --no-fund` 读取锁文件，自动运行 `postinstall` 校验工程内的包与入口 |
| 测试 | `npm test` 运行[工作区测试](./Tests/workspaces.test.js)，核对有效路由与组件映射、旧链接、目录检索、语言偏好及数据库资源 |
| 构建 | `npm run build` 生成 `dist/`，检查 `dist/index.html` 非空后上传静态站点 `jobs-web-demo` |
| 日志 | 无论成败都尝试上传已有的 `install.log`、`test.log` 和 `build.log` 到 `jobs-web-demo-logs`。站点与日志均保留 7 天 |

[父仓 Web 工作流](https://github.com/JobsKits/JobsBaseConfig/blob/main/.github/workflows/web-demo-build.yml)按父仓固定的子模块提交分别安装、测试和构建 JavaScript 与 Vue 3，独立归档站点和日志。静态站点需另行部署。浏览器手势和剪贴板授权需在目标设备上操作。真实互聊可按[局域网巡检](#websocket-chat)另验。

## 五、<span id="inventory">项目规模与依赖</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

截至 2026-12-19，[运行目录](./JobsByVuePackages/Catalog/src/index.js)包含 15 组、76 个一级项、12 个二级项。一级项中有 2 个网络请求子目录，余下 74 个一级实验与 12 个二级实验合计 86 个可运行 Demo。

### 5.1、<span id="code-size">源码构成</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

> 本工程提供客户端实验，无独立后端服务。

| 类别 | 文件数 | 行数 | 行数占比 |
| --- | ---: | ---: | ---: |
| 业务与页面 | 63 | 11397 | 93.79% |
| 测试 | 1 | 119 | 0.98% |
| 配置与脚本 | 6 | 635 | 5.23% |

```mermaid
pie showData
    title 源码行数分布
    "业务与页面" : 11397
    "测试" : 119
    "配置与脚本" : 635
```

### 5.2、<span id="dependencies">直接依赖</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

按根 [package.json](./package.json) 的运行与开发依赖去重，列出 4 个外部直接包，版本、许可按已入库的 [package-lock.json](./package-lock.json) 记录。均来自公开 npm 源。项目内的[私有工作区](./JobsByVuePackages/) 随仓提供，版本为 `1.0.0`，未单列许可。[JobsMobileDB](./Packages/JobsMobileDB/package.json) 使用随仓的 `0.1.0-dev` 本地包（Apache-2.0）。

| 用途 | 锁定版本 | 许可 |
| --- | --- | --- |
| 浏览器自动巡检 | `playwright` 1.65.1 | Apache-2.0 |
| 组件与构建 | `vue` 3.5.46、`vite` 8.4.0、`@vitejs/plugin-vue` 6.0.11 | MIT |

[演示工作区](./JobsByVuePackages/Demos/package.json)另外直接引用的外部包为 `jsbarcode` 3.12.3 MIT、`pako` 2.1.0 (MIT AND Zlib)、`qrcode-generator` 2.0.4 MIT，用于条码、压缩和二维码。

## 六、<span id="repository">父仓定位与开发工具</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

可单独检出本仓，也可以在 [JobsBaseConfig](https://github.com/JobsKits/JobsBaseConfig) 中按[子模块登记](https://github.com/JobsKits/JobsBaseConfig/blob/main/.gitmodules)定位。`path` 是本地目录，`url` 是固定克隆地址，`branch` 指定跟踪分支。复现父仓的版本需要子仓可取得父仓记录的那次提交。

```ini
[submodule "JobsBaseConfig@JobsVue3BaseConfigDemo"]
    path = JobsBaseConfig@JobsVue3BaseConfigDemo
    url = https://github.com/JobsKits/JobsVue3BaseConfigDemo
    branch = main
```

| 父仓来源 | 默认子模块地址 |
| --- | --- |
| [GitHub · JobsKits](https://github.com/JobsKits/JobsBaseConfig) | [JobsVue3BaseConfigDemo](https://github.com/JobsKits/JobsVue3BaseConfigDemo) |
| [Gitee · JobsGo](https://gitee.com/JobsGo/JobsBaseConfig) | 仍指向 [GitHub 上的子仓](https://github.com/JobsKits/JobsVue3BaseConfigDemo)，本地另配的 [Gitee 远端](https://gitee.com/JobsGo/jobs-vue3-base-config-demo)需单独选择 |

安装或更新本工程的项目级 Agent Skills，见 [Scripts](./Scripts/README.md)。

### <span id="jobs-toc-heading-14" data-jobs-toc="v2">[ScriptsByAI.command](./Scripts/ScriptsByAI.command/ScriptsByAI.command)</span><!-- jobs-toc:heading-end -->

> **用途**　根据[本仓清单](./Scripts/ScriptsByAI.command/Skills.list)安装或更新项目级 Agent Skills，启动 Demo 时可以跳过。

- 在仓库根目录运行脚本，查看同步范围。回车继续，`Ctrl+C` 取消。
- 检查 Node.js 22.20 及以上、`npx`、`skills` CLI 和 [**Git**](https://git-scm.com/) 后，联网获取 [JobsSkills](https://github.com/JobsKits/JobsSkills) 默认分支的内容。
- 同步到 `.agents/skills/`，将实际提交写入 `skills-lock.json`。失败时按终端提示查看临时日志。[参数与安装范围](./Scripts/ScriptsByAI.command/README.md)

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
