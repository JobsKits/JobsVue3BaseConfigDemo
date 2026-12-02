# Vue 3 App 骨架资产盘点

2026-11-30 核对 Swift UIKit 1.0 在 iPhone 18 Pro／iOS 27.2 模拟器里的正常首屏、设置和联系人字母索引。菜单和其他状态以本机 Swift 工作树（HEAD `1f72c80f`）及现行资产盘点补充核对。Vue 运行目录按浏览器实际能力发布，Swift 控制器 ID 用于逐项对照和兼容旧 URL。 [Swift 骨架盘点](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/项目相关报告.md/App骨架功能盘点.md>) · [逐路由对照](<./Vue 3 路由对照表.md>)

## 一、壳层和持久化

| 资产 | 行为、默认值、持久化和生命周期 | 代码 |
| --- | --- | --- |
| 首页目录与导航 | 居中 App 标题、左侧抽屉及右侧功能菜单。默认仅展开第一组，各组可独立展开，目录只显示可运行的 Web 实验。右侧菜单提供搜索、全部展开或收缩及设置。使用 URL 开启 Demo 子页和分享地址，页面标题含 `@` 时显示主、副标题。Demo 子页使用单个主题菜单，最近使用的刷新归入该菜单。 | [App](../src/App.vue) · [分组](../src/DemoGroups.vue) |
| 独立搜索 | 从右侧菜单进入，隐藏首页导航和浮动入口。按现行分组名、示例名称、技术说明、译名或保留的稳定 ID 实时搜索，保留首页编号和结果层级。提交或打开结果后持久化最近 20 个关键词，可逐条删除或二次确认清空。取消后恢复此前的分组与滚动位置。 | [App](../src/App.vue) · [目录索引](../JobsByVuePackages/Catalog/src/index.js) |
| 置顶、最近、排序与返回 | 长按或左滑显示置顶动作，有内容时在首页首组展示，普通分组移走对应行。取消置顶后恢复原分组。抽屉进入最近使用，最多 30 条。分组顺序保存至当前浏览器，支持拖动和键盘移动，其他组固定末尾。旧置顶和最近使用记录优先解析到现行 Web 入口，并按实际目标去重。默认从 Demo 返回时回顶部并收缩，关闭收缩后恢复原分组与滚动。设置、最近及搜索返回保留现场。 | [App](../src/App.vue) · [列表](../src/DemoList.vue) · [偏好](../JobsByVuePackages/Shell/src/preferences.js) |
| 侧滑抽屉 | 半屏抽屉含用户与设备信息、浏览器诊断、最近使用、设置、关于。默认内容跟随，也可设为内容固定，切页、点遮罩或按退出键可关。浏览器使用示例账户和可读设备字段，诊断页记录当前网页最多 30 条脚本错误或未处理的 Promise 拒绝，并附三个 JavaScript 示例错误。 | [抽屉](../src/DemoDrawer.vue) · [抽屉页面](../src/DemoDrawerPage.vue) |
| 首页浮动控件 | 当前时间默认开启，可长按拖动、松手停靠，点按进入世界时钟。世界时钟保存 12／24 小时格式。橙色按钮暂停或恢复旋转计时，紫色按钮在顶部与底部之间跳转。进入搜索或子页时隐藏浮动控件并暂停对应更新。 | [浮动控件](../src/DemoFloatingControls.vue) · [世界时钟](../src/RootWorldClock.vue) |
| 设置、主题与语言 | 设置页顶栏右侧留空。主题整行循环跟随系统、白天和黑夜。语言、开屏内容和五种列表文字样式各自展开，语言含简繁中文、藏文、英日法西德俄韩文及 Tagalog。选择持久化，跟随系统时监听系统变化。开屏、时钟、返回、抽屉和启动入口保存到当前浏览器。开发模式另外显示可持久化的离页调试提示选项。 | [设置页](../src/DemoSettings.vue) · [列表文字](../src/DemoListText.vue) · [偏好](../JobsByVuePackages/Shell/src/preferences.js) |
| 开屏与启动入口 | 默认使用本地图片展示 5 秒，可跳过。另支持本地 GIF、远程图片、本地及远程视频，远程资源失败时保留随包素材。默认进入 Demo 列表，也可显示 Demo、消息、我的三个底部入口。倒计时在离开开屏时清理。分享路由直达对应页面。 | [开屏](../src/DemoSplash.vue) · [App](../src/App.vue) |
| 安装与包管理 | 五个私有 workspace 随项目源码分发。安装后检查实际解析位置与启动资源。 | [清单](../package.json)、[安装钩子](../Tools/Postinstall/postinstall.mjs) |
| 从终端运行项目 | Finder／Windows 资源管理器的运行菜单调用项目 `dev` 脚本。Vite 在开发服务就绪后自动打开本轮实际 URL，端口变化时跟随新地址。此行为按次执行，无额外偏好；终端保留服务，按 `Ctrl+C` 停止。 | [开发启动脚本](../package.json) |

## 二、Demo 实现与浏览器差异

- 运行目录有 14 组、83 个 Web Demo 和 2 个子目录，组件首次打开时加载。169 条旧 Swift 路由逐项标记为现行入口、兼容链接、原生宿主、Web 部分能力待实现、Web 待实现或 Fetch 禁用。
- 「联系人字母索引」使用 Swift 同一组 58 条演示联系人，支持按字母或 # 跳组、触控拖动、定位气泡、键盘导航和点击姓名提示。 [联系人索引](../JobsByVuePackages/Demos/src/ContactIndex.vue)
- 倒计时默认从 7 到 0，完成后可以重新发送。正计时和进度示例使用浏览器计时，离开时释放定时器。
- 「数据库 → IndexedDB」使用同源对象仓库、名称前缀索引和事务完成增删改查。新数据库从空列表开始，首次打开导入五个旧 Web 存储里能够识别的记录。导入与完成标记一次提交，原键保留。页面卸载关闭连接，遇到数据库不可用时显示错误并可重试。草稿媒体仍由独立的 IndexedDB 数据库管理。 [数据库](../JobsByVuePackages/Demos/src/BrowserDatabase.vue) · [事务与迁移](../JobsByVuePackages/Demos/src/browser-database.js)
- 「下拉头像为轮播图」由当前头像进入，触控下拉或方向键展开。点按头像滑出相册与照相同组菜单，取消独立且红底白字。相册接收图片或视频，浏览器支持时调用相机。HTML Video 默认静音，右上可切换，加载和缓冲显示中央转圈。离页释放所选文件，后台停止播放。[轮播](../JobsByVuePackages/Demos/src/AvatarCarousel.vue) · [菜单包](../JobsByVuePackages/MediaSourceSheet/README.md)
- 「消息」进入后显示一般站内信和进阶系统消息两行。一般站内信在紧凑区域保留读消息、已读、排序和加载。进阶系统消息以模态弹窗复用列表库，提供网格、批量勾选、红底删除确认、左滑及长按置顶。演示数据保留在当前消息页，弹窗关闭时释放选中和手势状态。 [入口](../JobsByVuePackages/Demos/src/SocialLab.vue) · [列表包](../JobsByVuePackages/AdvancedList/README.md)
- Canvas 演示二维码、Code128 和手写笔迹。手写输入使用 Pointer Events。日期与滑块使用原生浏览器表单，确认用 HTML 对话框，部分触控 Demo 另提供键盘或鼠标入口。
- 网络页区分本地模拟和真实 Fetch。真实请求支持自定义回显服务、串并行请求、取消、测试图片上传和下载。跨域 HTTP 由服务端允许当前来源。WebSocket 互聊在 HTTP 页面默认使用网页主机名和 `8765`，也可填写终端给出的地址。HTTPS 页面须使用 WSS。消息留在当前页面，离开时关闭连接。CONNECT 与 TRACE 移出运行目录，旧链接展示限制。 [网络实验](../JobsByVuePackages/Demos/src/NetworkLab.vue) · [Fetch 规范](https://fetch.spec.whatwg.org/#forbidden-method)
- 容器实验用 `window.postMessage` 演示页面与 iframe 双向消息，浏览器内帐号和命名空间为本地教学数据。PWA 以 Service Worker 和 Cache Storage 实际运行离线页面，安全上下文下可注册及清理自己的缓存和 Worker。 [容器实验](../JobsByVuePackages/Demos/src/ContainerLab.vue) · [网页消息标准](https://html.spec.whatwg.org/multipage/web-messaging.html#web-messaging)
- 图片工具使用 File API 与 CSS 滤镜，剪贴板依赖浏览器授权和安全上下文。消息、评论、发帖和登录入口按本地演示标注。 [工具](../JobsByVuePackages/Demos/src/ToolsLab.vue) · [业务页面](../JobsByVuePackages/Demos/src/BusinessLab.vue)
- iOS SDK 专属入口和暂缺浏览器实现的实验记录在对照表，已知旧地址显示实际边界。浏览器开屏通过点按打开新标签页，设备摇动、系统配对和原生崩溃文件属于 iOS 侧体验。部分深层演示文案仍保留中文。

原 Swift「首页联动」仍可在逐路由对照查阅。 [逐路由对照](<./Vue 3 路由对照表.md>)

## 三、验证

| 类型 | 结果 |
| --- | --- |
| 2026-11-30 Web 能力复查 | Chromium 使用静态子目录加载 83 个 Demo、2 个子目录、36 条兼容跳转和 49 个退役入口，均无未捕获页面异常。实测新版目录、搜索、旧置顶与最近使用去重，以及网页诊断。独立中文路径源码副本通过 npm ci、安装钩子、7 项测试及生产构建。 |
| IndexedDB | Chromium 441×899 和 macOS WKWebView 390×844 实测事务增改删、名称索引、旧数据一次性迁移和重新进入恢复。Chromium 补验拒绝访问后重试、退出关闭连接和跨标签页更新冲突。320px 页面未见横向溢出。 |
| 网络、容器与工具 | Chromium 生产子目录实测本地回环服务器上的七种 Fetch 方法、串并行、取消、上传下载、WebSocket 文本与二进制；同时验证 iframe、离线 Worker、文件滤镜、合成相机和隔离授权剪贴板。实测日志、构建日志和截图位于本机 `build/BrowserRegression/WebPlatformReview/`。 |
| WebSocket 终端互聊 | 2026-12-01 本机 Chrome 与真实 `websocket_chat` 在回环地址验证连接、双向文本、主动断开及零未捕获页面异常。截图、步骤和日志见 `build/Automation/`。同 Wi-Fi 其他实体设备待验。 [巡检](../Tools/browser-inspection.mjs) |
| 历史 Swift 壳层对齐验证 | iOS 模拟器确认首页、设置和联系人索引画面。Chromium 在 441×899 触控视口核对导航、分组、搜索历史、置顶、排序、最近使用、世界时钟及主题恢复，抽测 320px 和 1440px 布局。设置、开屏资源及联系人触控另行实测。6 项 Node 测试及 Vite 构建通过，从静态子目录加载全部 169 条目录路由，44 条待移植入口显示登记状态。截图保存在本机 `build/BrowserRegression/SwiftParity/`。 |
| 历史安装和构建 | 从独立源码快照使用 Node.js 26.13.1 运行安装后检查、五项 Node 测试和 Vite 生产编译，资源缺失时安装后钩子失败。制品在 `dist/`，复跑日志和摘要在本机 `build/CIRegression/`。 |
| 右键启动 | 2026-11-30 通过已安装的 macOS 运行脚本及本机 PowerShell 运行脚本回归。占用 `5173` 后，浏览器测试回调各收到一次终端显示的 `http://localhost:5174/`，首页和入口模块均返回 HTTP 200。五项测试和 Vite 生产构建通过。Finder、Windows 资源管理器的实际菜单点击待验。 |
| 历史浏览器交互 | Chromium 桌面与 390px 视口抽测通过，覆盖搜索、倒计时、前进与后退、系统主题变化、主题和语言恢复及本地 CRUD。手机端可展开 18 个分组。遍历 169 条路由时无页面异常，44 条待移植路由显示对应状态。鼠标手写、笔迹恢复与画布清空通过。本地日志在 `build/BrowserRegression/`。 |
| 头像轮播 | 2026-11-29 Vite 生产编译和 5 项测试通过。Chrome 390px 触控视口实测底部菜单、红底取消、下拉展开、样片播放及静音切换。相机实拍待在支持的手机浏览器验收。 |
| 搜索历史 | Chrome 390px 触控视口实测图标删除、清空在左、取消在右，取消保留记录，确认后持久化空列表。 |
| 消息 | Vite 生产编译和 5 项测试通过。Chrome 390px 触控视口实测普通站内信、进阶弹窗、选中状态、左滑删除、长按置顶、删除确认与取消以及网格切换。 |
| 横向与竖向刷新 | `JobsSwiftRefresherDemoVC` 为唯一入口。动画插件默认折叠，形变、双球与转圈效果同时应用于两个列表，两列表各自重新加载和追加，标记、条目与定时器按页面管理。Vite 生产构建和 5 项测试通过。Chrome 390px 触控视口已验折叠、双球跨轴与独立追加。 |
| 子目录运行 | WebKit 27.2 在桌面和 390px 视口从静态站子目录抽测首页、搜索、倒计时和偏好恢复。 |
| 范围 | 外部 HTTP、WebSocket、系统剪贴板授权、实际 Safari／Firefox 应用及 GitHub 托管构建待验。 |
