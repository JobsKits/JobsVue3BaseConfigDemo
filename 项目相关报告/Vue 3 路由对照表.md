# <span id="前言">Vue 3 路由对照表</span>

2026-11-30 按 Vue 组件、公开路由和浏览器实际能力复查。Swift UIKit 提供界面和交互参考，并保留 169 条旧目录记录（18 组、144 个一级项和 25 个二级项）以供查证。

## 一、Vue 3 运行目录

当前目录有 15 组、86 个可运行 Demo 和 2 个子目录。首页、搜索和最近使用采用 Web 名称。联网、权限或本地模拟的前提见对应条目和 [骨架资产盘点](<./Vue 3 App 骨架资产盘点.md>)。

| Web 分组 | Demo | 子目录 |
| --- | --- | --- |
| 微应用与容器技术学习 | 5 | 0 |
| 数据库 | 1 | 0 |
| 基础功能与导航容器 | 2 | 0 |
| 浏览器与设备能力 | 1 | 0 |
| 计时与进度 | 13 | 0 |
| 文本标签 | 1 | 0 |
| Web 组件与异步 | 4 | 0 |
| 网络请求 | 14 | 2 |
| 炫技特效 | 8 | 0 |
| Web 界面与表单 | 10 | 0 |
| 实用工具集 | 15 | 0 |
| 常见功能页面 | 4 | 0 |
| 富文本与普通文本 | 2 | 0 |
| 页面转场与抽屉 | 3 | 0 |
| 其他 | 2 | 0 |

数据库组的 `IndexedDBDemo` 演示对象仓库、名称前缀索引及事务增删改查。符合条件的旧 Web 样例会在首次打开时导入，原记录保留。 [Vue 页面](../JobsByVuePackages/Demos/src/Sections/database/BrowserDatabase.vue) · [数据层](../JobsByVuePackages/Demos/src/Sections/database/browser-database.js) · [IndexedDB 规范](https://w3c.github.io/IndexedDB/#transaction-construct)

数据库组的 [JobsMobileDB](../JobsByVuePackages/Demos/src/Sections/database/MobileDB.vue) 使用 `JobsMobileDBDemo`，按需加载 [**WebAssembly**](https://webassembly.org/) 共享核心，使用 [**OPFS**](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system) 保存分账号消息。[演示逻辑](../Packages/JobsMobileDB/Assets/Demo.mjs) · [实测记录](./JobsMobileDB/Chrome.json)

旧的重复或已替换链接直接打开对应 Web 示例。其余旧链接显示适用条件并提供返回目录入口。Fetch 禁用的 CONNECT 和 TRACE 只保留旧链接说明。 [Fetch 规范](https://fetch.spec.whatwg.org/#forbidden-method)

## 二、逐路由对照

### 2.1、微应用与容器技术学习

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 微应用 / 微程序：JS 与 Native 白名单桥接 | `JobsMicroApplicationDemoVC` | Web 示例 · 网页与 iframe 双向消息 · window.postMessage | [ContainerLab.vue](../JobsByVuePackages/Demos/src/Sections/micro-apps/ContainerLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsMicroApplicationDemoVC/JobsMicroApplicationDemoVC.swift>) |
| 应用多开：宿主内独立账号会话 | `JobsMultiSessionDemoVC` | Web 示例 · 多账号独立会话 · localStorage 示例数据 | [ContainerLab.vue](../JobsByVuePackages/Demos/src/Sections/micro-apps/ContainerLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsMultiSessionDemoVC/JobsMultiSessionDemoVC.swift>) |
| mPaaS：平台能力协议与本地适配器 | `JobsMPaaSDemoVC` | Web 示例 · 微应用注册表 · 本地教学账号与内置微应用 | [ContainerLab.vue](../JobsByVuePackages/Demos/src/Sections/micro-apps/ContainerLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsMPaaSDemoVC/JobsMPaaSDemoVC.swift>) |
| 沙箱环境：命名空间文件与越界拒绝 | `JobsSandboxDemoVC` | Web 示例 · 命名空间草稿与路径校验 · localStorage | [ContainerLab.vue](../JobsByVuePackages/Demos/src/Sections/micro-apps/ContainerLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsSandboxDemoVC/JobsSandboxDemoVC.swift>) |
| PWA：原生离线包与 Service Worker | `JobsPWADemoVC` | Web 示例 · PWA 离线页面 · Service Worker · Cache API | [ContainerLab.vue](../JobsByVuePackages/Demos/src/Sections/micro-apps/ContainerLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@微应用与容器技术学习/Demo@微应用学习/JobsPWADemoVC/JobsPWADemoVC.swift>) |

### 2.2、数据库

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| Core Data本地数据库示例 | `JobsCoreDataDemoVC` | 旧链接 → `IndexedDBDemo` · IndexedDB | [BrowserDatabase.vue](../JobsByVuePackages/Demos/src/Sections/database/BrowserDatabase.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@数据库/Demo@CoreData/JobsCoreDataDemoVC.swift>) |
| FMDB示例 | `FMDBDemoVC` | 旧链接 → `IndexedDBDemo` · IndexedDB | [BrowserDatabase.vue](../JobsByVuePackages/Demos/src/Sections/database/BrowserDatabase.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@数据库/Demo@FMDB/Demo@FMDB.swift>) |
| Realm示例 | `JobsRealmDemoVC` | 旧链接 → `IndexedDBDemo` · IndexedDB | [BrowserDatabase.vue](../JobsByVuePackages/Demos/src/Sections/database/BrowserDatabase.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@数据库/Demo@Realm/JobsRealmDemoVC.swift>) |
| WCDB 示例 | `WCDBDemoVC` | 旧链接 → `IndexedDBDemo` · IndexedDB | [BrowserDatabase.vue](../JobsByVuePackages/Demos/src/Sections/database/BrowserDatabase.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@数据库/Demo@WCDB/Demo@WCDB.swift>) |
| ObjectBox | `ObjectBoxDemoVC` | 旧链接 → `IndexedDBDemo` · IndexedDB | [BrowserDatabase.vue](../JobsByVuePackages/Demos/src/Sections/database/BrowserDatabase.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@数据库/Demo@ObjectBox/ObjectBoxDemoVC.swift>) |

### 2.3、系统能力与硬件通信

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 应用间跳转 | `JobsAppJumpDemoVC` | Web 部分能力待实现。 系统应用互跳需要用户触发并取决于设备、注册协议和浏览器；已实现的 HTTP/HTTPS 新标签页跳转见 JobsOpenDemoVC。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@应用间跳转/JobsAppJumpDemoVC/JobsAppJumpDemoVC.swift>) |
| Rust OCR 离线识别 | `JobsRustOCRDemoVC` | Web 待实现。 可移植 OCR 引擎至 WebAssembly，但当前未打包引擎或模型。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@RustOCR/JobsRustOCRDemoVC.swift>) |
| ARKit · 空间实验室 | `JobsARKitDemoVC` | 原生宿主。 ARKit 是 Apple 原生 SDK；独立 WebXR 属于不同能力。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@ARKit/JobsARKitDemoVC.swift>) |
| Core Text 排版实验 | `CoreTextLearningDemoVC` | 旧链接 → `RichTextDemoVC` · 富文本预览 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@CoreText/CoreTextLearningDemoVC.swift>) |
| 设备越狱风险检测与业务门禁 | `JobsDeviceGuardDemoVC` | 原生宿主。 iOS 设备完整性和越狱检测不属于普通网页能力。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsDeviceGuard/JobsDeviceGuardDemoVC/JobsDeviceGuardDemoVC.swift>) |
| 本地录音与音频管理 | `JobsAudioRecorderDemoVC` | Web 待实现。 可用授权麦克风、MediaRecorder 和 IndexedDB 或下载，当前无录音页面。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsAudioRecorder/JobsAudioRecorderDemoVC.swift>) |
| 语音消息与倍速播放 | `JobsVoicePlaybackDemoVC` | Web 待实现。 可用 HTMLAudioElement 与 playbackRate，实现仍缺失。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@语音消息播放/JobsVoicePlaybackDemoVC/JobsVoicePlaybackDemoVC.swift>) |
| 📶 JobsBluetooth 全能力 Demo | `JobsBluetoothDemoVC` | Web 部分能力待实现。 Web Bluetooth 支持面及 BLE 能力有独立边界，无法承诺 JobsBluetooth 原生全能力。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsBluetooth/JobsBluetoothDemoVC.swift>) |
| 🧭 CoreMotion DSL Demo | `JobsCoreMotionDemoVC` | Web 部分能力待实现。 浏览器的设备方向和运动事件存在平台与授权限制，不能提供 Core Motion DSL。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@CoreMotion/JobsCoreMotionDemoVC.swift>) |
| 🪟 SceneDelegate 多场景与窗口会话 | `JobsSceneDelegateDemoVC` | 原生宿主。 UIWindowScene、SceneDelegate 生命周期属于 UIKit。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@SceneDelegate/JobsSceneDelegateDemoVC/JobsSceneDelegateDemoVC.swift>) |
| 📳 动作切换 App 图标 | `JobsMotionAppIconDemoVC` | 原生宿主。 网页清单图标不等同于通过动作调用 iOS 动态 App 图标接口。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@动作切换App图标/JobsMotionAppIconDemoVC.swift>) |
| 📸 截屏后 Tips 提示 | `JobsScreenshotTipsDemoVC` | 原生宿主。 网页不能被告知用户截取操作系统屏幕。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsScreenCapture/JobsScreenshotTipsDemoVC.swift>) |
| 🙈 禁止截屏：敏感内容保护 | `JobsScreenshotProtectionDemoVC` | 原生宿主。 网页不能阻止用户截屏。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@JobsScreenCapture/JobsScreenshotProtectionDemoVC.swift>) |
| 📱 全局横竖屏切换 | `JobsLandscapeSwitchDemoVC` | Web 部分能力待实现。 ScreenOrientation.lock 取决于浏览器、设备及显示状态，不能切换整个系统的屏幕方向。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityLandscapeDemoVC/JobsOCParityLandscapeDemoVC.swift>) |
| 📋 系统剪贴板及粘贴提示 | `JobsClipboardCueDemoVC` | Web 示例 · 剪贴板与粘贴反馈 · Clipboard API · 需要浏览器授权 | [ToolsLab.vue](../JobsByVuePackages/Demos/src/Sections/utilities/ToolsLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityClipboardDemoVC/JobsOCParityClipboardDemoVC.swift>) |
| 📱 iOS Widget | `JobsWidgetDemoVC` | 原生宿主。 WidgetKit 桌面小组件与 iOS 宿主绑定。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@系统能力与硬件通信/Demo@Widget/JobsWidgetDemoVC.swift>) |

### 2.4、JobsSwiftTimer系列衍生产品

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🐯 节流防抖 | `JobsWorkerDemoVC` | Web 示例 · 节流与防抖 | [Timers.vue](../JobsByVuePackages/Demos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@节流防抖/JobsWorkerDemoVC.swift>) |
| 🧠 任务中枢@TaskCenter | `TaskCenterComponentDemoVC` | Web 示例 · 任务队列与执行记录 | [TimingGames.vue](../JobsByVuePackages/Demos/src/Sections/shared/TimingGames.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@任务中枢/TaskCenterComponentDemoVC.swift>) |
| ⏰ JobsSwiftTimer | `TimerDemoVC` | Web 示例 · 正计时 | [Timers.vue](../JobsByVuePackages/Demos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@时间.swift>) |
| 🛠️ Jobs时间管理大师 | `JobsTimerMgrDemoVC` | 旧链接 → `TimerDemoVC` · 正计时 | [Timers.vue](../JobsByVuePackages/Demos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@JobsTimerMgr/Demo@JobsTimerMgr.swift>) |
| 🎲 时时彩@单页面管理多个Timer | `JobsMultiTimerTableDemoVC` | Web 示例 · 列表中的独立计时器 | [TimingGames.vue](../JobsByVuePackages/Demos/src/Sections/shared/TimingGames.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@时时彩/Demo@时时彩.swift>) |
| 动态时钟图标｜顺/逆时针 | `JobsImageRotationDemoVC` | Web 示例 · 指针旋转时钟 | [Timers.vue](../JobsByVuePackages/Demos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@JobsImageRotation/JobsImageRotationDemoVC.swift>) |
| 🏷️ 动效数字按钮 | `AnimatedButtonNumberDemoVC` | 旧链接 → `UIButtonDemoVC` · 按钮计数 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@动效数字按钮/Demo@动效数字（按钮标题）.swift>) |
| 🐎 跑马灯 / 🛞 轮播图 | `JobsMarqueeDemoVC` | Web 示例 · 自动轮播 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@跑马灯轮播图.swift>) |
| 下拉头像为轮播图 | `JobsAvatarHistoryDemoVC` | Web 示例 · 下拉头像为轮播图 · 文件选择与浏览器可用相机 | [AvatarCarousel.vue](../JobsByVuePackages/Demos/src/Sections/shared/AvatarCarousel.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@下拉头像历史/JobsAvatarHistoryDemoVC/JobsAvatarHistoryDemoVC.swift>) |
| 💥 倒计时按钮 | `JobsCountdownDemoVC` | Web 示例 · 倒计时按钮 | [Timers.vue](../JobsByVuePackages/Demos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@倒计时.swift>) |
| 时钟 | `ClockDemoVC` | Web 示例 · 本地时钟 | [Timers.vue](../JobsByVuePackages/Demos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@钟.swift>) |
| 🎲 抽奖轮盘@仿系统减速曲线 | `LuckyWheelDemoVC` | Web 示例 · 抽奖轮盘 | [TimingGames.vue](../JobsByVuePackages/Demos/src/Sections/shared/TimingGames.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@抽奖轮盘/Demo@抽奖轮盘.swift>) |
| 🧧 红包雨 | `RedPacketRainDemoVC` | Web 示例 · 🧧 红包雨 | [TimingGames.vue](../JobsByVuePackages/Demos/src/Sections/shared/TimingGames.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@红包雨/Demo@红包雨.swift>) |
| 💣 任意UIView.layer@导火索倒计时效果 | `JobsCountdownLayerDemoVC` | Web 示例 · 带进度条的倒计时 | [Timers.vue](../JobsByVuePackages/Demos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@任意UIView.layer倒计时/Demo@任意UIView（此例是UIButton）.swift>) |
| 系统进度条 | `JobsSysProgressDemoVC` | 旧链接 → `JobsProgressDemoVC` · 可调进度条 | [Timers.vue](../JobsByVuePackages/Demos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@倒计时倒计时Layer/Demo@系统进度条+倒计时JobsTimer+进度（方向）模式/JobsSysProgressDemoVC.swift>) |
| 自定义进度条（进度值+前进方向） | `JobsProgressDemoVC` | Web 示例 · 可调进度条 | [Timers.vue](../JobsByVuePackages/Demos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@JobsSwiftTimer系列衍生产品/Demo@倒计时倒计时Layer/Demo@自定义进度条（进度值+前进方向）/JobsProgressDemoVC.swift>) |

### 2.5、Label

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🏷️ 动效数字标签 | `AnimationEffectLabelDemoVC` | 旧链接 → `UIButtonDemoVC` · 按钮计数 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@动效数字标签/Demo@动效数字（普通标签）.swift>) |
| 🏷️ UILabel+Scrolling｜四种定尺寸文字策略 | `UILabelScrollingDemoVC` | 旧链接 → `RichTextDemoVC` · 富文本预览 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@UILabel文字滚动/UILabelScrollingDemoVC.swift>) |
| 🏷️ UILabel / UIButton.titleLabel 表现列表 | `JobsLabelBehaviorDemoVC` | 旧链接 → `RichTextDemoVC` · 富文本预览 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityLabelBehaviorDemoVC/JobsOCParityLabelBehaviorDemoVC.swift>) |
| 🏷️ 可交互自定义 Label | `JobsInteractiveLabelDemoVC` | 旧链接 → `RichTextDemoVC` · 富文本预览 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityInteractiveLabelDemoVC/JobsOCParityInteractiveLabelDemoVC.swift>) |
| • 带小圆点文本及对齐 | `JobsBulletTextDemoVC` | 旧链接 → `RichTextDemoVC` · 富文本预览 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityBulletTextDemoVC/JobsOCParityBulletTextDemoVC.swift>) |
| 🔄 UILabel 文字旋转 | `JobsLabelRotationDemoVC` | Web 示例 · 文字旋转 · CSS transform | [MoreControls.vue](../JobsByVuePackages/Demos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityLabelRotationDemoVC/JobsOCParityLabelRotationDemoVC.swift>) |

### 2.6、阿里巴巴矢量图标库

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| JobsIconfont｜图片、图标字体与文字字体 | `JobsIconfontDemoListVC` | Web 待实现。 原生图标、字体与缓存子项均无对应页面。外部图片轮播与 PWA 缓存各有独立实验。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontDemoListVC.swift>) |
| ↳ 远程图片与错误兜底 | `JobsIconfontDemoListVC.remoteImage` | Web 待实现。 真实的浏览器图片加载/失败反馈已另有入口；此处没有原生同款兜底图演示。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontRemoteImageDemoVC.swift>) |
| ↳ 列表复用与防串图 | `JobsIconfontDemoListVC.reuse` | Web 待实现。 虚拟列表与异步图片状态隔离可 Web 实现。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontReuseListDemoVC.swift>) |
| ↳ 缓存命中、清理与重载 | `JobsIconfontDemoListVC.cache` | Web 待实现。 Cache API 可实现显式读写，不等于原生图片缓存。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontCacheDemoVC.swift>) |
| ↳ Icon Font / Unicode / UIImage | `JobsIconfontDemoListVC.iconFont` | Web 待实现。 Web 字体与 Unicode 可实现；UIImage 是 iOS 专有类型。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontGlyphDemoVC.swift>) |
| ↳ 阿里妈妈文字字体 | `JobsIconfontDemoListVC.textFont` | Web 待实现。 需授权和随包字体资源后，通过 @font-face 实现。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@阿里巴巴矢量图标库/Demo@JobsIconfont/JobsIconfontTextFontDemoVC.swift>) |

### 2.7、Pods集成@其他外源框架使用示例

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🔽 下拉三角小菜单 | `FSPopoverDemoVC` | Web 示例 · 下拉选择菜单 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@FSPopoverView.swift>) |
| 🏞️ 利用第三方进行图片加载 | `PicLoadDemoVC` | Web 示例 · 远程图片轮播 · 外部图片加载与失败反馈 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@图片加载/Demo@图片加载.swift>) |
| 🍚 选择器 | `BRPickerDemoVC` | 旧链接 → `JobsSwiftCalendarDemoVC` · 日期选择器 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@BRPickerViewSwift.swift>) |
| 🌛 朋友圈@GKPhotoBrowserByUIKit | `GKPhotoBrowserByUIKitDemoVC` | Web 示例 · 动态中的照片预览 | [BusinessLab.vue](../JobsByVuePackages/Demos/src/Sections/shared/BusinessLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@UIKIit朋友圈ByGKPhotoBrowser/Demo@UIKIit朋友圈ByGKPhotoBrowser.swift>) |
| 🌛 朋友圈@GKPhotoBrowserByTexture | `GKPhotoBrowserByTextureSwiftSupportDemoVC` | 旧链接 → `GKPhotoBrowserByUIKitDemoVC` · 动态中的照片预览 | [BusinessLab.vue](../JobsByVuePackages/Demos/src/Sections/shared/BusinessLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@TextureSwiftSupport朋友圈ByGKPhotoBrowser/Demo@TextureSwiftSupport朋友圈ByGKPhotoBrowser.swift>) |
| 📖 Texture | `ComponentKitLikeKitchenSinkVC` | 原生宿主。 Texture / AsyncDisplayKit 是原生 UI 框架。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@Texture/Demo@Texture.swift>) |
| 📅 日历 | `LunarDemoVC` | 旧链接 → `JobsSwiftCalendarDemoVC` · 日期选择器 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@Lunar.swift>) |
| 📊 Excel | `XLSXDemoVC` | Web 待实现。 可选支持浏览器的 XLSX 解析器；当前表格 Demo 只演示固定首列，不读取工作簿。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@XLSX/Demo@XLSX.swift>) |
| 🪵 PDF | `PDFDemoVC` | Web 待实现。 可用浏览器内置 PDF 或前端渲染库。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@PDF.swift>) |
| 😝 PromiseKit | `PromiseKitDemoVC` | Web 示例 · Promise 并发与错误处理 · Promise.all · Promise.allSettled | [UtilityExamples.vue](../JobsByVuePackages/Demos/src/Sections/shared/UtilityExamples.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@PromiseKit/PromiseKitDemoVC.swift>) |
| 🧒 Lottie动画 | `LottieDemoVC` | Web 待实现。 可接入 Web 播放器和实际动效资产。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@Lottie.swift>) |
| ☠️ 骨架屏 | `SkeletonViewDemoVC` | 旧链接 → `EmptyTableViewDemoVC` · 加载与空态列表 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@骨架屏视图/Demo@骨架屏视图.swift>) |
| 🌹 弹出方式 | `SwiftEntryKitDemoVC` | 旧链接 → `UIAlertDemoVC` · 网页对话框 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@其他外源框架使用示例/Demo@SwiftEntryKit/Demo@SwiftEntryKit.swift>) |
| 💬 LiveChat | `LiveChatDemoVC` | Web 待实现。 需网页兼容的在线聊天服务或真实离线示例。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@LiveChat.swift>) |

### 2.8、Pods集成@网络请求适用示例

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🌍 JobsNetworking 公共网络接口 | `JobsNetworkingListDemoVC` | Web 子目录 · 联网 HTTP 请求 · Fetch API · 受 CORS 与服务可用性限制 | [路由页](../src/App.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingListDemoVC.swift>) |
| ↳ Demo@ 请求接口.swift | `JobsNetworkingListDemoVC.requestAPI` | Web 示例 · 链式请求 | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@请求接口(配置请求头).swift>) |
| ↳ Demo@ 上传文件.swift | `JobsNetworkingListDemoVC.uploadFile` | Web 示例 · 上传测试图片 · 发送到公开回显服务 | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@上传文件(配置请求头).swift>) |
| ↳ Demo@ 同步并发请求.swift | `JobsNetworkingListDemoVC.concurrentRequests` | Web 示例 · 并发请求 | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@同步并发请求(配置请求头).swift>) |
| ↳ Demo@ 下载文件到本地.swift | `JobsNetworkingListDemoVC.downloadToLocal` | Web 示例 · 浏览器下载文件 | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@下载文件(配置请求头).swift>) |
| ↳ Demo@ 一般数据请求.swift | `JobsNetworkingListDemoVC.generalRequest` | Web 示例 · 请求与取消 | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking共用网络接口/JobsNetworkingDemoSubVC/Demo@一般数据请求(配置请求头).swift>) |
| 🌍 JobsNetworking 本地模拟数据 | `JobsNetworkingDemoVC` | Web 示例 · HTTP 请求与本地模拟响应 · 示例数据在浏览器本地生成 | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@JobsNetworking本地模拟数据/VCs/JobsNetworkingDemoVC.swift>) |
| 🐒 猿题库网络请求框架@Objc | `YTKNetworkDemoVC` | Web 子目录 · HTTP 请求方法 · Fetch API · 受 CORS 与服务可用性限制 | [路由页](../src/App.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ GET | `YTKNetworkDemoVC.GET` | Web 示例 · GET | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ POST | `YTKNetworkDemoVC.POST` | Web 示例 · POST | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ PUT | `YTKNetworkDemoVC.PUT` | Web 示例 · PUT | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ DELETE | `YTKNetworkDemoVC.DELETE` | Web 示例 · DELETE | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ PATCH | `YTKNetworkDemoVC.PATCH` | Web 示例 · PATCH | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ HEAD | `YTKNetworkDemoVC.HEAD` | Web 示例 · HEAD | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ OPTIONS | `YTKNetworkDemoVC.OPTIONS` | Web 示例 · OPTIONS | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ CONNECT | `YTKNetworkDemoVC.CONNECT` | Fetch 禁用。 Fetch 禁止此请求方法。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↳ TRACE | `YTKNetworkDemoVC.TRACE` | Fetch 禁用。 Fetch 禁止此请求方法。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Demo@YTKNetwork/Demo@YTKNetwork.swift>) |
| ↔️ WebSocket 双向通信 | `JobsWebSocketDemoVC` | Web 示例 · ↔️ WebSocket 双向通信 · 需要可达服务。HTTPS 页面使用 wss:// | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@WebSocket/JobsWebSocketDemoVC/JobsWebSocketDemoVC.swift>) |
| 🛜 Moya网络请求框架 | `MoyaDemoVC` | 旧链接 → `JobsNetworkingListDemoVC.requestAPI` · 链式请求 | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@Moya/Demo@Moya.swift>) |
| 🛜 Alamofire网络请求框架 | `AFDemoVC` | 旧链接 → `JobsNetworkingListDemoVC.requestAPI` · 链式请求 | [NetworkLab.vue](../JobsByVuePackages/Demos/src/Sections/networking/NetworkLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Pods集成@网络请求适用示例/Demo@Alamofire/Demo@Alamofire.swift>) |

### 2.9、3rd集成@区分设备条件编译

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🚀 Unity | `UnityDemoVC` | 原生宿主。 原路由是 Swift 宿主集成；独立 Unity Web 构建是另一产物。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@3rd集成@区分设备条件编译/Demo@Unity/Demo@Unity.swift>) |
| 🐦 Swift ➤ Flutter | `FlutterDemoVC` | 原生宿主。 原路由调用 Swift 宿主内的 Flutter 引擎；Flutter Web 是另一产物。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@3rd集成@区分设备条件编译/Demo@Flutter/Demo@Flutter.swift>) |

### 2.10、直播项目相关

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| ⏺️ 本地录制到系统相册 | `HKLocalRecordVC` | Web 部分能力待实现。 网页可在授权后录制并下载，原生系统相册写入无法承诺。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@HaishinKit/HaishinKit@本地录制到系统相册.swift>) |
| 🌘 直播间@滚动留言 | `LiveCommentDemoVC` | Web 待实现。 可用浏览器实时消息与滚动视图。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@直播间滚动留言模块/Demo@直播间滚动留言模块.swift>) |
| 📺 直播推流 | `HKLiveVC` | Web 部分能力待实现。 浏览器可 WebRTC 发布，但 Swift 的 HaishinKit 直播推流路径及服务协议缺失。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@HaishinKit/HaishinKit@直播推流.swift>) |
| 📹 播放器@BMPlayer(🛜 网络流量监控) | `BMPlayerDemoVC` | Web 待实现。 HTMLVideoElement 可作为通用播放器，原生流量监控能力无法直接映射。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@BMPlayer/VC/Demo@BMPlayer.swift>) |
| 📹 播放器@PNPlayer | `PNPlayerDemoVC` | Web 待实现。 HTMLVideoElement 可作为通用播放器，PNPlayer 框架未接入。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@直播项目相关/Demo@PNPlayer/Demo@PNPlayer.swift>) |

### 2.11、炫技特效

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🗜️ UITableViewCell的折叠效果 | `FoldTableDemoVC` | Web 示例 · 折叠列表 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@UITableViewCell的折叠效果/Demo@UITableViewCell的折叠效果.swift>) |
| 👛 钱包卡片效果 | `JobsWalletDemoVC` | 旧链接 → `JobsCardStackDemoVC` · 可滑动卡片 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@钱包卡片效果/Demo@钱包卡片效果.swift>) |
| ☁️ 镂空特效 | `TransparentRegionVC` | Web 待实现。 CSS 遮罩、clip-path 或 Canvas 可实现。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@镂空特效/Demo@镂空特效.swift>) |
| 🧩 打马赛克 | `MosaicDemoListVC` | Web 待实现。 两种马赛克交互均尚未接入。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@打马赛克/MosaicDemoListVC.swift>) |
| ↳ 整图粗细马赛克 | `MosaicDemoListVC.wholeImage` | Web 待实现。 Canvas 可像素化本地图片。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@打马赛克/MosaicWholeImageDemoVC.swift>) |
| ↳ 手势涂抹马赛克 | `MosaicDemoListVC.brush` | Web 待实现。 Canvas 及 Pointer Events 可实现涂抹。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@打马赛克/MosaicBrushDemoVC.swift>) |
| 👍 长按点赞冒泡 | `JobsLongPressLikeDemoVC` | Web 示例 · 👍 长按点赞冒泡 | [MoreControls.vue](../JobsByVuePackages/Demos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@长按点赞冒泡/JobsLongPressLikeDemoVC.swift>) |
| 🔴 抖音双球刷新动画 | `JobsDouyinRefreshDemoVC` | 旧链接 → `EmptyTableViewDemoVC` · 加载与空态列表 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@抖音双球刷新动画/JobsDouyinRefreshDemoVC.swift>) |
| 🌍 球形特效（可拖动点选） | `SphereDemoVC` | Web 示例 · 🌍 球形特效（可拖动点选） | [MoreControls.vue](../JobsByVuePackages/Demos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@球形特效（可拖动点选）/Demo@球形特效（可拖动点选）.swift>) |
| 🔘 不规则形状按钮 | `IrregularButtonDemoVC` | Web 示例 · 🔘 不规则形状按钮 | [MoreControls.vue](../JobsByVuePackages/Demos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@不规则形状按钮/Demo@不规则形状按钮.swift>) |
| 🃏 GXCard 式滑动卡片堆 | `JobsCardStackDemoVC` | Web 示例 · 可滑动卡片 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityCardStackDemoVC/JobsOCParityCardStackDemoVC.swift>) |
| ↕️ 指定 Y 区间拖动并吸附 | `JobsDockingScrollDemoVC` | Web 示例 · ↕️ 指定 Y 区间拖动并吸附 | [MoreControls.vue](../JobsByVuePackages/Demos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityDockingScrollDemoVC/JobsOCParityDockingScrollDemoVC.swift>) |
| 🧭 苹果滑动开锁@带骨架屏的呼吸效果 | `SlideToUnlockDemoVC` | Web 示例 · 滑杆解锁交互 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@苹果滑动开锁/Demo@苹果滑动开锁.swift>) |
| 🔒 手势解锁 | `GestureUnlockDemoVC` | Web 示例 · 🔒 手势解锁 · 本地教学图案 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@九宫格手势解锁/Demo@九宫格手势解锁.swift>) |
| ⏱️ 仪表盘 | `FTDashboadDemoVC` | 旧链接 → `JobsProgressDemoVC` · 可调进度条 | [Timers.vue](../JobsByVuePackages/Demos/src/Sections/timers/Timers.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@炫技特效/Demo@仪表盘/Demo@仪表盘.swift>) |

### 2.12、实用UI@Sys

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🔘 按钮的替代解决方案 | `JobsButtonDemoVC` | 旧链接 → `UIButtonDemoVC` · 按钮计数 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@JobsButton/JobsButtonDemoVC.swift>) |
| 🔘 按钮 | `UIButtonDemoVC` | Web 示例 · 按钮计数 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@按钮.swift>) |
| 🔘 依据状态为按钮设置不同背景颜色 | `UIButtonBackgroundColorDemoVC` | 旧链接 → `UIButtonDemoVC` · 按钮计数 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@UIButton上背景色 ➤ state/Demo@UIButton上背景色 ➤ state.swift>) |
| 🌞 BaseWebView | `BaseWebViewDemoVC` | Web 部分能力待实现。 浏览器只能用受 CSP frame-ancestors/X-Frame-Options 等约束的 iframe，无法复现 WKWebView。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@网页加载互动.swift>) |
| ✍️ UITextField | `UITextFieldDemoVC` | Web 示例 · 单行输入与密码 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@输入框.swift>) |
| ✍️ UITextView | `UITextViewDemoVC` | Web 示例 · 多行文本输入 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@输入文本.swift>) |
| ✍️ 手写板｜本地保存与离开确认 | `JobsHandwritingDemoVC` | Web 示例 · ✍️ 手写板｜本地保存与离开确认 | [InputLabs.vue](../JobsByVuePackages/Demos/src/Sections/shared/InputLabs.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@手写板/JobsHandwritingDemoVC.swift>) |
| 🗄️ UITableView | `EmptyTableViewDemoVC` | Web 示例 · 加载与空态列表 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@UITableView.swift>) |
| 联系人字母索引 | `JobsContactIndexDemoVC` | Web 示例 · 联系人字母索引 | [ContactIndex.vue](../JobsByVuePackages/Demos/src/Sections/system-ui/ContactIndex.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@联系人字母索引/JobsContactIndexDemoVC.swift>) |
| 🗄️ UITableView设置圆角和边距 | `UITableViewCellCornerDemoVC` | 旧链接 → `EmptyTableViewDemoVC` · 加载与空态列表 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@UITableViewCell切圆角方案/UITableViewCellCornerDemoVC.swift>) |
| 🗄️ UICollectionView | `EmptyCollectionViewDemoVC` | Web 示例 · 加载与空态网格 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@UICollectionView.swift>) |
| 💬 JobsSwiftComment | `JobsSwiftCommentDemoVC` | Web 示例 · 评论与回复 · 本地示例数据 | [BusinessLab.vue](../JobsByVuePackages/Demos/src/Sections/shared/BusinessLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@JobsSwiftComment/JobsSwiftCommentDemoVC.swift>) |
| 🔍 JobsSwiftSearcher | `JobsSwiftSearcherDemoVC` | Web 示例 · 示例关键词搜索 · 本地示例词条与搜索历史 | [InputLabs.vue](../JobsByVuePackages/Demos/src/Sections/shared/InputLabs.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@JobsSwiftSearcher/JobsSwiftSearcherDemoVC.swift>) |
| 👆 3D Touch / Context Menu | `JobsContextMenuDemoVC` | 旧链接 → `FSPopoverDemoVC` · 下拉选择菜单 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityContextMenuDemoVC/JobsOCParityContextMenuDemoVC.swift>) |
| 😂 按钮完全覆盖在 Cell 上 | `JobsButtonCoverCellDemoListVC` | 旧链接 → `EmptyTableViewDemoVC` · 加载与空态列表 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@按钮完全盖在Cell上/VC/JobsButtonCoverCellDemoListVC.swift>) |
| ↳ UITableViewCell 形式 | `JobsButtonCoverCellDemoListVC.tableView` | 旧链接 → `EmptyTableViewDemoVC` · 加载与空态列表 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@按钮完全盖在Cell上/VC/Demo@按钮完全盖在UITableViewCell上.swift>) |
| ↳ UICollectionViewCell 形式 | `JobsButtonCoverCellDemoListVC.collectionView` | 旧链接 → `EmptyCollectionViewDemoVC` · 加载与空态网格 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用UI@Sys/Demo@按钮完全盖在Cell上/VC/Demo@按钮完全盖在UICollectionViewCell上.swift>) |
| 🧭 系统导航栏@富文本标题 | `JobsNavigationDemoVC` | Web 示例 · 网页导航栏与富文本标题 | [MoreControls.vue](../JobsByVuePackages/Demos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@系统导航栏.swift>) |

### 2.13、实用工具集

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🪲 JobsDebugPanel 调试面板与环境切换 | `JobsDebugPanelDemoVC` | 原生宿主。 原生运行时 Debug 面板无 Web 对应，同站浏览器诊断是不同能力。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsDebugPanel/JobsDebugPanelDemoVC/JobsDebugPanelDemoVC.swift>) |
| 📢 本地通知 | `LocalNotificationDemoVC` | Web 部分能力待实现。 Notifications API 受浏览器、权限、安装条件和 Service Worker 限制，不等同于 iOS 调度本地通知。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@本地通知/LocalNotificationDemoVC.swift>) |
| 🧹 JobsSwiftRefresher | `JobsSwiftRefresherDemoVC` | Web 示例 · 横向与竖向刷新 · 独立刷新与加载更多 | [RefreshDirections.vue](../JobsByVuePackages/Demos/src/Sections/shared/RefreshDirections.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftRefresher/Demo@JobsSwiftRefresher.swift>) |
| ⌨️ 键盘 | `KeyboardDemoVC` | 旧链接 → `UITextFieldDemoVC` · 单行输入与密码 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@键盘.swift>) |
| 📷 相机/相册/录像与照片滤镜 | `PhotoAlbumDemoVC` | Web 示例 · 本地图片与 CSS 滤镜 · File API · CSS filter | [ToolsLab.vue](../JobsByVuePackages/Demos/src/Sections/utilities/ToolsLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@相册选择/Demo@相册选择.swift>) |
| 🔐 图片加盐后转字符串存取 | `JobsSaltedImageStoreDemoVC` | Web 待实现。 文件字节转换与本地存储可实现，现有文本编码 Demo 并非这个页面。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParitySaltedImageDemoVC/JobsOCParitySaltedImageDemoVC.swift>) |
| 🎲 随机数测试模块 | `JobsRandomNumberDemoVC` | Web 示例 · 随机数与概率 | [ToolsLab.vue](../JobsByVuePackages/Demos/src/Sections/utilities/ToolsLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityRandomNumberDemoVC/JobsOCParityRandomNumberDemoVC.swift>) |
| 🌍 JobsSwiftCountryCodeCtrl | `JobsSwiftCountryCodeCtrlDemoVC` | Web 示例 · 国际电话区号选择 | [UtilityExamples.vue](../JobsByVuePackages/Demos/src/Sections/shared/UtilityExamples.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftCountryCodeCtrl/JobsSwiftCountryCodeCtrlDemoVC.swift>) |
| 📅 JobsSwiftCalendar | `JobsSwiftCalendarDemoVC` | Web 示例 · 日期选择器 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftCalendar/JobsSwiftCalendarDemoVC.swift>) |
| 📊 JobsSwiftExcel｜任意冻结列与四种文字策略 | `JobsSwiftExcelDemoVC` | Web 示例 · 首列固定的滚动表格 · CSS sticky · 单元格坐标 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftExcel/JobsSwiftExcelDemoVC.swift>) |
| 🔥 JobsSwiftPatch | `JobsSwiftPatchDemoVC` | 原生宿主。 Swift 补丁框架绑定原生运行时。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftPatch/JobsSwiftPatchDemoVC.swift>) |
| 🕹️ ControlEvents | `JobsControlEventsDemoVC` | 旧链接 → `UIButtonDemoVC` · 按钮计数 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@控制层回调.swift>) |
| ➕ 数字步进输入 | `JobsSwiftNumberStepperDemoVC` | 旧链接 → `UIButtonDemoVC` · 按钮计数 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftNumberStepper/JobsSwiftNumberStepperDemoVC.swift>) |
| 图形验证码 | `JobsSwiftGraphicCaptchaDemoVC` | Web 示例 · 图形验证码 | [UtilityExamples.vue](../JobsByVuePackages/Demos/src/Sections/shared/UtilityExamples.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@JobsSwiftGraphicCaptcha/JobsSwiftGraphicCaptchaDemoVC.swift>) |
| 🌍 JobsTabBarCtrl | `TabBarDemoVC` | Web 示例 · 标签页切换 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@自定义TabBar/Demo@自定义TabBar.swift>) |
| 🏷️ Toast | `ToastDemoVC` | Web 示例 · 短时提示 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@弹出提示.swift>) |
| ⚠️ 系统的弹出框 | `UIAlertDemoVC` | Web 示例 · 网页对话框 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@系统弹出框.swift>) |
| 🐎 二维码/条形码 | `QRCodeDemoVC` | Web 示例 · 二维码与条形码 · Canvas · jsbarcode · qrcode-generator | [BarcodeDemo.vue](../JobsByVuePackages/Demos/src/Sections/utilities/BarcodeDemo.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@生成二维码和条形码.swift>) |
| 👮 中国大陆公民身份证号码校验 | `CNIDDemoVC` | Web 示例 · 中国大陆身份证号码校验 | [UtilityExamples.vue](../JobsByVuePackages/Demos/src/Sections/shared/UtilityExamples.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@中国大陆居民身份证验证/Demo@中国大陆居民身份证验证.swift>) |
| 🧧 TraitChange | `TraitChangeDemoVC` | Web 示例 · 响应式布局与显示特征 · matchMedia · 主题、宽度、字号与文字方向 | [MoreControls.vue](../JobsByVuePackages/Demos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@测试UITraitChange.swift>) |
| 🚀 JobsOpen | `JobsOpenDemoVC` | Web 示例 · 在新标签页打开网址 · HTTP / HTTPS | [ToolsLab.vue](../JobsByVuePackages/Demos/src/Sections/utilities/ToolsLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@打开模块.swift>) |
| SnapKit 约束动画 | `SnapKitAnimationDemoVC` | Web 示例 · CSS 布局变换动画 | [MoreControls.vue](../JobsByVuePackages/Demos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/SnapKitAnimationDemoVC.swift>) |

### 2.14、一些常见功能模块页面

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 消息 | `MessageListDemoVC` | Web 示例 · 消息 · 本地示例数据 | [SocialLab.vue](../JobsByVuePackages/Demos/src/Sections/shared/SocialLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/临时项目页面/经典的消息页面/MessageListDemoVC.swift>) |
| 📝 图文发帖编辑与草稿存取 | `JobsPostDraftDemoVC` | Web 示例 · 📝 图文发帖编辑与草稿存取 · IndexedDB | [BusinessLab.vue](../JobsByVuePackages/Demos/src/Sections/shared/BusinessLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityPostDraftDemoVC/JobsOCParityPostDraftDemoVC.swift>) |
| 🔥 编辑个人资料 | `LGOEditProfileDemoVC` | Web 示例 · 🔥 编辑个人资料 · localStorage | [BusinessLab.vue](../JobsByVuePackages/Demos/src/Sections/shared/BusinessLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/临时项目页面/编辑个人资料/VC/LGOEditProfileDemoVC.swift>) |
| 🏠 首页联动 | `HomeLinkageDemoListVC` | Web 待实现。 返现和菜单联动子项均尚未接入。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/Demo@首页联动/VC/HomeLinkageDemoListVC.swift>) |
| ↳ 🏠 首页联动 | `HomeLinkageDemoListVC.cashback` | Web 待实现。 联动页签可用浏览器布局与滚动，当前无实际返现示例。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/Demo@首页联动/VC/Demo@首页联动.swift>) |
| ↳ 🧭 首页联动切换子页面 @Pod | `HomeLinkageDemoListVC.linkageMenu` | Web 待实现。 菜单和内容同步滚动可用 Web 实现，当前无实现。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@补充资料与示例/Demo@首页联动切换子页面/JobsSwiftLinkageMenuViewDemoVC.swift>)  · 子目录中仅显示标题 |
| 🔑 JobsAppDoor｜双风格认证 | `JobsAppDoorDemoVC` | Web 示例 · 双风格登录注册演示 · 本地模拟账号流程 | [BusinessLab.vue](../JobsByVuePackages/Demos/src/Sections/shared/BusinessLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/Demo@注册登陆（JobsAppDoor）/Demo@注册登陆（JobsAppDoor）.swift>) |

### 2.15、JXSegmentedView

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 首页联动 | `CashbackRootVC` | Web 待实现。 与 HomeLinkageDemoListVC.cashback 使用同一个 Swift 控制器。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@一些常见功能模块页面/Demo@首页联动/VC/Demo@首页联动.swift>) |

### 2.16、富文本/普通文本处理

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 📚 Markdown 文档浏览器 | `JobsMarkdownDocumentsDemoVC` | Web 待实现。 浏览器可安全加载随包 Markdown 并渲染，当前无页面。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@富文本／普通文本处理/Demo@JobsSwiftMarkdown/JobsMarkdownDocumentsDemoVC.swift>) |
| 🌋 富文本 | `RichTextDemoVC` | Web 示例 · 富文本预览 · 输入文字并预览强调样式 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@富文本／普通文本处理/Demo@富文本/Demo@富文本.swift>) |
| 🌋 普通文本和富文本的融合数据类型 | `JobsTextDemoVC` | 旧链接 → `RichTextDemoVC` · 富文本预览 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@JobsText.swift>) |
| 🗜️ 字符串压缩、解压 | `JobsStringCompressionDemoVC` | Web 示例 · 文本压缩与解压 | [ToolsLab.vue](../JobsByVuePackages/Demos/src/Sections/utilities/ToolsLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@Label/Demo@双端功能对齐/JobsOCParityStringCompressionDemoVC/JobsOCParityStringCompressionDemoVC.swift>) |

### 2.17、安全推页面（高度自定义）

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 🧩 UIView支持上下左右Push和原路返回 | `JobsViewPushDemoVC` | Web 示例 · 四向页面转场 | [MoreControls.vue](../JobsByVuePackages/Demos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@安全推页面（高度自定义）/Demo@JobsViewPush/JobsViewPushDemoVC.swift>) |
| 🗂️ 侧滑抽屉：方向、比例与跟随模式 | `JobsSideDrawerDemoVC` | Web 示例 · 侧滑抽屉与内容跟随 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@安全推页面（高度自定义）/Demo@JobsSideDrawer/JobsSideDrawerDemoVC.swift>) |
| ⛑️ 支持上下左右安全Push和原路返回 | `SafetyPushDemoVC` | Web 示例 · 防重复触发的页面转场 | [MoreControls.vue](../JobsByVuePackages/Demos/src/Sections/shared/MoreControls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@安全推页面（高度自定义）/Demo@推出页面/Demo@安全Push/Demo@支持上下左右安全Push和原路返回.swift>) |
| ⛑️ 安全Present | `SafetyPresentDemoVC` | 旧链接 → `UIAlertDemoVC` · 网页对话框 | [Controls.vue](../JobsByVuePackages/Demos/src/Sections/shared/Controls.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@安全推页面（高度自定义）/Demo@推出页面/Demo@安全Present/Demo@安全Present.swift>) |

### 2.18、其他

| UIKit 目录 | 原控制器 ID | Vue 3 去向 | Vue 3 源码 | UIKit 源码 |
| --- | --- | --- | --- | --- |
| 📦 本地 SPM 综合能力 | `SwiftPackageManagerDemoVC` | 原生宿主。 Swift Package Manager 的 Swift 包消费不发生在该 Vue 浏览器运行时。 | — | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@其他/Demo@SwiftPackageManager/SwiftPackageManagerDemoVC.swift>) |
| 🛢️ 解码 | `SafeCodableDemoVC` | Web 示例 · JSON 解码与值规范化 | [ToolsLab.vue](../JobsByVuePackages/Demos/src/Sections/utilities/ToolsLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@解码.swift>) |
| ❄️ 雪花算法 | `SnowflakeDemoVC` | Web 示例 · ❄️ 雪花算法 | [ToolsLab.vue](../JobsByVuePackages/Demos/src/Sections/utilities/ToolsLab.vue) | [Swift](<../../JobsBaseConfig@JobsSwiftBaseConfigDemo/JobsSwiftBaseConfigDemo/业务逻辑/控制器/Demo@功能列表根目录/Section@实用工具集/Demo@其他/Demo@Snowflake.swift>) |

### 2.19、<span id="media-grid">基础功能与导航容器</span> <a href="#前言" style="font-size:17px; color:green;"><b>🔼</b></a> <a href="#🔚" style="font-size:17px; color:green;"><b>🔽</b></a>

| 入口 | 路由 ID | 范围 | Vue 源码 |
| --- | --- | --- | --- |
| 九宫格 | `JobsMediaGridDemoVC` | 浏览器编辑、只读预览与媒体来源 | [MediaGridDemo.vue](../JobsByVuePackages/Demos/src/Sections/basic-navigation/MediaGridDemo.vue) |
| 朋友圈 | `JobsMediaGridMomentsDemoVC` | 本地动态、只读九宫格与横排操作 | [MediaGridDemo.vue](../JobsByVuePackages/Demos/src/Sections/basic-navigation/MediaGridDemo.vue) |

<a id="🔚" href="#前言" style="font-size:17px; color:green; font-weight:bold;">我是有底线的➤点我回到首页</a>
