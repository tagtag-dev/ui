<script setup lang="ts">
import { Alert, DataPanel, Grid } from "@tagjs/ui";
import PageTitle from "@/components/PageTitle.vue";
import { SITE } from "@/config/site";

interface ChangeGroup {
  title: string;
  icon: string;
  items: string[];
}

interface Release {
  version: string;
  date: string;
  latest?: boolean;
  summary: string;
  link?: string;
  groups: ChangeGroup[];
}

const releases: Release[] = [
  {
    version: "0.1.11",
    date: "2027-01-01",
    latest: true,
    summary:
      "补齐表单公共类型：新增 FormSubmitEvent / FormSubmitHandler / FormErrorEvent / FormValidateHandler，FormDialog 支持 beforeClose，校验失败与提交事件类型与运行时一致；Chart click 使用 ECElementEvent。无破坏性变更。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.1.11",
    groups: [
      {
        title: "缺陷修复",
        icon: "i-lucide-bug",
        items: [
          "新增并导出 FormSubmitEvent<TState>（Event & { data: TState }）、FormSubmitHandler<TState> 与 FormValidateHandler，可从 @tagjs/ui 与 @tagjs/ui/form 导入。",
          "FormDialogProps.onSubmit / FormDrawerProps.onSubmit 改为 FormSubmitHandler；Form / FormDialog / FormDrawer / SchemaForm 的 submit 事件载荷改为 FormSubmitEvent，业务代码可直接读取 event.data。",
          "新增 FormErrorEvent / FormErrorItem，Form / SchemaForm / SchemaRenderer 的 error 事件载荷由 unknown 改为带 errors 的校验失败事件。",
          "FormDialog 补上 beforeClose 透传，与文档及 FormDrawer 对齐；validate prop 统一为 FormValidateHandler；Chart click 载荷改为 ECElementEvent。",
          "components-manifest 补回 DataTable 公共类型导出，避免入口重新生成时丢失已有类型。",
        ],
      },
      {
        title: "测试与文档",
        icon: "i-lucide-sparkles",
        items: [
          "表单组件单测补充 event.data 断言、error.errors 载荷与 FormDialog beforeClose 阻止关闭用例。",
          "演示站、文档表单页与代码片段改为读取 event.data；重新生成 API 参考。",
        ],
      },
    ],
  },
  {
    version: "0.1.10",
    date: "2027-01-01",
    summary:
      "修复 DateInput 年度面板跨年后初始展示年份与选中周期不一致的问题；统一后台管理页树列表、列表主标签与设置小节标题的字号层级。无破坏性变更。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.1.10",
    groups: [
      {
        title: "缺陷修复",
        icon: "i-lucide-bug",
        items: [
          "DateInput 年度面板初始年份改为优先取已选周期年份、其次 min 年份，最后回退当前年份，避免跨年后面板停在新的一年。",
        ],
      },
      {
        title: "演示与细节规范",
        icon: "i-lucide-sparkles",
        items: [
          '菜单管理 / 组织架构管理树列表移除 size="sm"，恢复默认 md 尺寸，节点文字与页面其他列表字号一致。',
          "角色权限矩阵主标签、设置页小节标题、导航项与部门表单预览标题、用户详情安全列表项、用户表格部门列统一为 text-sm；次要说明保持 text-xs。",
        ],
      },
    ],
  },
  {
    version: "0.1.9",
    date: "2026-12-31",
    summary:
      "修复独立 Vite 项目开发模式下编程式通知无反应的问题：@tagjs/ui/vite 自动排除 @tagjs/* 依赖预构建，避免通知队列等模块级状态出现双实例；修正 themeBoot 类型声明依赖。无破坏性变更。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.1.9",
    groups: [
      {
        title: "缺陷修复",
        icon: "i-lucide-bug",
        items: [
          "notifySuccess / notifyInfo / notifyWarning / notifyError：Vite dev 下 @tagjs/ui/vite 自动将 @tagjs/ui、@tagjs/core、@tagjs/pro 加入 optimizeDeps.exclude，修复通知队列被预构建与源码各持一份导致通知不渲染的问题。",
          "themeBoot 插件类型改为从 vite 引入，ui() 显式标注 Plugin[]，发布类型声明不再引用未声明的 vite-plus。",
        ],
      },
      {
        title: "开发体验",
        icon: "i-lucide-shield-check",
        items: [
          'exclude 通过 Vite 配置数组拼接合并，保留宿主已有排除项；apply: "serve" 仅作用于开发服务器，生产构建行为不变。',
          "新增 ui() 组合测试（插件顺序、配置合并、scanPackages 去重、themeBoot 开关），UI 全量 1395 例通过。",
        ],
      },
    ],
  },
  {
    version: "0.1.8",
    date: "2026-12-31",
    summary:
      "Vue 3.5 迁移收尾：24 个组件补迁移响应式 props 解构与 useTemplateRef，修复 Watermark 选项变更不重绘；补齐 21 个边界分支测试并清理死代码。无破坏性变更。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.1.8",
    groups: [
      {
        title: "Vue 3.5 迁移收尾",
        icon: "i-lucide-sparkles",
        items: [
          "24 个组件 props 迁移为响应式解构，5 处模板引用迁移到 useTemplateRef；修复 4 处解构变量同名遮蔽。",
          "Watermark 修复：水印选项改为 computed 内重建，选项变更正确触发重绘；保留项补充固化注释说明保留原因。",
        ],
      },
      {
        title: "质量加固",
        icon: "i-lucide-shield-check",
        items: [
          "新增 21 个边界分支测试（快捷键多选、moveMany/shiftSelection、流程 service 成败路径等），Pro 覆盖率回到门禁线以上。",
          "删除 cloneBranch / gcd 不可达死代码；CI 体积门禁增加 2% 容差带，消除产物正常波动误报。",
        ],
      },
    ],
  },
  {
    version: "0.1.7",
    date: "2026-12-30",
    summary:
      "组件全面迁移到 Vue 3.5 响应式 props 解构 / useTemplateRef / defineModel 并移除旧浏览器降级；删除 Flow 旧字段与 v1 快照、表格筛选字符串 DSL 等历史兼容代码；修复 apps/pro 类型检查与设计器 UX 细节。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.1.7",
    groups: [
      {
        title: "组件 API 现代化",
        icon: "i-lucide-sparkles",
        items: [
          "全量 withDefaults 迁移为 Vue 3.5 响应式 props 解构，仅保留 4 个整体转发 props 的组件；15 处模板引用迁移到 useTemplateRef，PortalLayoutSwitch 迁移到 defineModel。",
          "删除 ResizeObserver / matchMedia / structuredClone 等现代浏览器 API 的存在性守卫与降级分支，改用 Object.hasOwn / toSorted 等原生 API。",
        ],
      },
      {
        title: "破坏性变更",
        icon: "i-lucide-triangle-alert",
        items: [
          "Flow 删除 FlowNode.assignee 旧字段（统一 assignees 规则数组）与 v1 实例快照迁移，parseFlowInstance 仅接受 version 2。",
          "DataTable 删除行重排废弃 from/to 字段与筛选字符串 DSL 解析；SlideSection 删除 tone / wide 兼容 props；CLI 模板菜单删除历史数据平铺分支。",
        ],
      },
      {
        title: "类型与 UX",
        icon: "i-lucide-shield-check",
        items: [
          "apps/pro 补齐 ui 源码检查环境，修复 13 处被通配 *.vue 声明掩盖的 Nuxt UI 类型偏差，全仓 typecheck 4/4 通过。",
          "设计器列宽把手 focus-inset 内缩焦点环、拖拽浮层对齐 z-modal 令牌，样式令牌违规清零；依赖升级 vite-plus 1.12.0 / vue-tsc 3.4.5 / vue-router 5.7.7 / shiki 4.8.3。",
        ],
      },
    ],
  },
  {
    version: "0.1.6",
    date: "2026-12-30",
    summary:
      "修复主题设置侧栏背景预览缩略图发白不显示的问题，提升预览渐变浓度；CLI 生成项目将顶栏标题与页签后缀一并改写为项目名。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.1.6",
    groups: [
      {
        title: "主题设置",
        icon: "i-lucide-sparkles",
        items: [
          "sidebarPreview() 末尾纯色基底改由 background 简写写入，ThemeSidebarPanel 同步改用 background 绑定，修复背景预览色块发白、渐变丢失。",
          "提高缩略图渐变浓度（辉光 68% / 18%、线条 38% / 26%），48px 色块中可清晰区分全部侧栏背景预设。",
        ],
      },
      {
        title: "CLI 与文档",
        icon: "i-lucide-terminal",
        items: [
          "tagtag example 与完整模板初始化同步改写 adminTitle / titleSuffix 及 .env.example 默认值，生成项目不再残留 TAGTAG ADMIN。",
          "补充 Vue / Nuxt 两条生成路径的单元测试，并更新 CLI 完整示例使用指南文案。",
        ],
      },
    ],
  },
  {
    version: "0.1.5",
    date: "2026-12-30",
    summary:
      "文档站 Open Source 模块细节收口，Pro 演示站迁移至 Imperial Gold 黑金工程视觉并自托管 Geist 字体；修复 Core 路由守卫在首页自身无权限时的重定向死循环；CLI 轻量 Vue / Nuxt 后台模板补全菜单驱动侧栏、页面与按钮权限、共享 Pinia 演示数据、vue-tsc 类型检查与构建分包。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.1.5",
    groups: [
      {
        title: "文档站与首页",
        icon: "i-lucide-book-open",
        items: [
          "Open Source 模块：包详情（统计、简介、查看文档 / GitHub）移到右侧终端预览上方，左侧四个包标签在大屏等分撑满高度；终端新增标题、序号、复制状态重置与逐包源码链接。",
          "窄屏下终端命令自动折行避免横向截断；标签、复制与源码链接补齐 focus-visible 焦点样式，标题比例与首页其他区块统一。",
        ],
      },
      {
        title: "Pro 演示站",
        icon: "i-lucide-sparkles",
        items: [
          "整体迁移至与文档站统一的 Imperial Gold 黑金工程视觉：64px 细线吸顶头、下划线导航、直角细线按钮、蓝图窗口与代码块，移除 macOS 交通灯、蓝色光晕与卡片阴影。",
          "自托管 Geist / Geist Mono 字体，统一设计令牌与语义色，补齐亮暗主题与窄屏适配。",
        ],
      },
      {
        title: "Core 与 CLI",
        icon: "i-lucide-terminal",
        items: [
          "Core 路由守卫：首页自身权限或角色不满足时取消本次导航，避免反复跳转首页的死循环，并补充单元测试。",
          "CLI 轻量模板：共享菜单工具按启用状态、排序、权限与已注册路由生成侧栏；菜单管理校验收敛到父级类型、成环、路由存在与路径唯一；新增 Pinia 演示状态并跨页面保留修改。",
          "Vue 模板新增 vue-tsc 类型检查与 Rolldown 运行库分包；Nuxt 模板补充 Vite 8 css.devSourcemap 迁移钩子与 pnpm overrides；doctor 增加 vue-tsc 检查与文档说明。",
        ],
      },
    ],
  },
  {
    version: "0.1.4",
    date: "2026-12-30",
    summary:
      "Pro BPM 能力升级：流程设计器新增并行分支 / 汇聚、或签 / 会签 / 依次审批、处理人规则与连线重连，运行态补齐认领 / 转办 / 委派 / 加签 / 撤回 / 超时 / 抄送已读、流程定义版本与 v2 实例快照、节点表单绑定与字段权限；补充移动端触控适配，Pro 演示站改为 macOS 风格并扩容文档页。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.1.4",
    groups: [
      {
        title: "流程设计器",
        icon: "i-lucide-workflow",
        items: [
          "新增并行分支 / 汇聚（fork / join）节点与并行度校验；审批节点支持或签 / 会签 / 依次审批与处理人规则解析。",
          "支持连线重连、条件分支与默认分支校验、属性面板按节点类型配置，并可选择表单以配置字段权限。",
          "画布支持多选、框选、批量移动、8px 网格吸附（可关）与只读进度图模式；新增 focusNode(key, zoom?) 聚焦指定节点。",
          "移动端适配：触摸平移、节点拖动、双指缩放与点按取消选择，窄屏设计器与运行态组件自适应并放大触控目标。",
        ],
      },
      {
        title: "运行态引擎",
        icon: "i-lucide-git-branch",
        items: [
          "待办协作补齐认领、转办、委派、加签、撤回、超时与抄送已读，实例历史与时间线记录完整操作轨迹。",
          "新增流程定义版本与乐观锁存储；实例快照升级至 v2 并兼容 v1 迁移，保留并行令牌、任务状态与变量快照。",
          "节点表单绑定：按绑定的表单与字段权限（只读 / 必填 / 隐藏）约束运行态字段，设计态与运行态共享同一模型。",
          "新增 FlowProgress / FlowTimeline / FlowTaskList / FlowApprovalPanel 运行态组件，FlowRuntimePanel 整合审批、进度与时间线。",
        ],
      },
      {
        title: "工程、演示站与文档",
        icon: "i-lucide-book-open",
        items: [
          "Pro 新增 @tagjs/pro/styles.css 样式入口与 style 字段，sideEffects 声明 **/*.css，修复宿主构建中的样式打包与扫描。",
          "SchemaRenderer 新增 binding 属性支持只读字段与字段权限；SchemaFields 栅格容器补齐 gap-4 字段间距。",
          "Pro 演示站切换为 macOS 风格（系统蓝、分段控件、vibrancy 顶栏、Xcode Dark 代码窗、交通灯窗口），亮暗主题与一屏落点收口。",
          "文档站 Pro 页扩容并隐藏右侧目录释放画布宽度，重新生成 API 参考、示例与 CLI 模板；FRAMEWORK_VERSION 同步至 ^0.1.4。",
        ],
      },
    ],
  },
  {
    version: "0.1.3",
    date: "2026-12-28",
    summary:
      "设计令牌与 Nuxt UI 主题规范收口：语义色自动选档、密度 / 字体族 / 高对比度维度、首屏主题缓存、统一字号 / 阴影 / 动效 / 层级 / 焦点令牌；通过官方 ui 配置覆写全部交互组件焦点环；拆分 DataTable 与远程下拉实现并补齐令牌与 Changelog 门禁。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.1.3",
    groups: [
      {
        title: "设计令牌与主题",
        icon: "i-lucide-palette",
        items: [
          "语义色自动选档：按 OKLCH 与 sRGB alpha 合成计算对比度，从全部预设最坏表面中选择满足 AA 的色阶；新增 density / fontFamily 外观维度、高对比度预设与 prefers-contrast 增强。",
          "首屏主题缓存：持久化已生成的主题 CSS 并在首帧直接注入，拒绝非法内容与超过 20KB 的缓存；侧栏背景预设统一为颜色唯一来源。",
          "令牌体系：display 字号扩展至 2xl 并补齐 5xl–9xl 缩放；新增 shadow-well、--z-* 语义层级、duration-fast/normal/slow、ease-out-expo 与 focus-inset；品牌暗色面板迁移 primary-* 固定色阶。",
          "Nuxt UI 官方覆写：新增 theme-overrides.ts，覆写 Button 对比度与 29 个交互组件焦点环（实色 outline-<role> + 2px，清默认 ring）；Vite 与 Nuxt 双端注入，宿主配置后写优先。",
        ],
      },
      {
        title: "组件与内部实现",
        icon: "i-lucide-boxes",
        items: [
          "DataTable 拆分：列定义、树形展开、行拖拽、筛选桥接与导出拆为独立模块，测试拆分为 DataTableAdvanced / DataTableTree，单文件体积下降。",
          "新增 useRemoteOptions 统一 AutoComplete / RemoteSelect / VirtualSelect 的防抖加载与竞态处理；useTablePersistence 写入防抖 150ms 并在卸载 / pagehide 时立即落盘。",
          "抽取 utils/number.ts 的 finiteOr 复用，移除 periodBounds 等未使用实现与重复工具代码。",
        ],
      },
      {
        title: "文档与工程",
        icon: "i-lucide-book-open",
        items: [
          "新增 docs/DESIGN-TOKENS.md 与主题页令牌参考，记录令牌表、对比度保证边界、官方覆写链路与宿主覆写契约。",
          "新增令牌守卫 scripts/check-tokens.mjs（708 文件 0 违规）与 Changelog 一致性门禁 scripts/check-changelog.mjs，均接入 pnpm check。",
          "CI 新增 libs 任务复用构建产物，E2E 改用内置浏览器的 Playwright 镜像；文档区块拆分、截图转 WebP、清理过时文档与资源。",
          "CLI FRAMEWORK_VERSION 与 Vue / Nuxt 完整示例依赖同步至 ^0.1.3。",
        ],
      },
    ],
  },
  {
    version: "0.1.2",
    date: "2026-12-25",
    summary:
      "DataTable 系统性增强：多级表头与列树、单元格合并、树形异步加载与展开策略、结构化筛选、选择全部筛选结果、列顺序 / 列宽持久化、导出与合计范围、行拖拽守卫；Core 菜单支持页面级缓存；日期区间组件窄屏宽度自适应。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.1.2",
    groups: [
      {
        title: "DataTable 增强",
        icon: "i-lucide-table-2",
        items: [
          "表头与列：支持多级表头 / 列树，工具栏拖动调整列顺序、固定 / 取消固定列、恢复默认设置，v-model:column-order 受控。",
          "单元格合并：表格级 spanMethod 与列级 spanMethod（列级优先），返回 rowspan / colspan。",
          "树形与展开：loadChildren 异步加载子行并支持失败重试，expandStrategy 支持 default / all / accordion，工具栏支持展开全部 / 收起全部。",
          "加载与样式：loadingMode 支持 skeleton / overlay，loadingOverlayInteractive 控制遮罩交互；新增 stripe 斑马纹、hover 悬停高亮、highlightCurrentRow 与高亮行 key。",
          "选择与筛选：rowSelectable / rowExpandable 行级控制，selectAllFiltered 选择全部筛选结果（含跨页与服务端回调）；表头筛选升级为文本 / 数字区间 / 日期区间 / 单选 / 多选，新增 filterChange 与 applyFilters 服务端桥接。",
          "导出、合计与拖拽：exportScope 支持当前页 / 全部筛选结果 / 选中行，exportFn 自定义导出钩子，summaryScope 支持当前页 / 全部筛选结果，行拖拽新增 canDrop 守卫与 rowId 语义落点。",
          "持久化：storageKey 扩展至密度、列显隐、固定列、列顺序、列宽与结构化列筛选，读取时逐项校验丢弃损坏数据。",
        ],
      },
      {
        title: "Core 与导航",
        icon: "i-lucide-layers",
        items: [
          "菜单页面级缓存：MenuNode 新增 keepAlive，collectMenuKeepAlive / applyMenuKeepAlive 与 adminKeepAlive / portalKeepAlive 同步到外壳与路由 meta，未配置时回退 meta.keepAlive。",
          "标签保留查询参数：AppShell / useShellLayout / TabsBar 按 route.fullPath 记录、匹配与回退标签，切换和关闭页面时不再丢失 query。",
        ],
      },
      {
        title: "组件修复",
        icon: "i-lucide-wrench",
        items: [
          "DateRangeInput / DateTimeRangeInput 宽度自适应：窄屏纵向堆叠、sm 及以上横向排列，字段 min-w-0 sm:flex-1 可收缩，分隔符仅 sm+ 显示。",
          "FileUpload 插槽统一通过 forwardedSlots 转发；useServerTable 查询去重、applyFilters(filters, force)、批量微任务合并与总数收缩后的越界页码收敛。",
          "补齐 ThemeSettingsButton、useShellLayout、useShellScroll 测试，扩充 DataTable / AppShell / AuthLayout / Chart / SplitPane / Statistic / TabsBar / RouteTransition 等用例。",
        ],
      },
      {
        title: "文档与工程",
        icon: "i-lucide-book-open",
        items: [
          "新增文档片段编译门禁 pnpm check:snippets（vue/compiler-sfc 完整编译 snippets/*.ts），并接入 pnpm check。",
          "新增宿主应用体积门禁 pnpm verify:app-size，校验 admin / docs / pro 构建产物 JS gzip 预算。",
          "重新生成 API 参考并同步类型契约、i18n 文案；新增单机报表平台设计与 SFC 代码模式 POC 设计文档。",
          "CLI sync-examples 跳过 node_modules 等生成目录；FRAMEWORK_VERSION 与完整示例依赖同步至 ^0.1.2。",
        ],
      },
    ],
  },
  {
    version: "0.1.1",
    date: "2026-12-22",
    summary:
      "组件与实例画廊细节修复：Calendar 宽度自适应、Breadcrumb 移动端不截断、DateInput / FileUpload 可访问名称补齐、紧凑图标按钮热区扩大，并统一打磨 6 个组件画廊。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.1.1",
    groups: [
      {
        title: "修复与可访问性",
        icon: "i-lucide-wrench",
        items: [
          "Calendar 根容器改为 w-full 自适应宽度，示例补齐区间约束、禁用日期与「回到今天」。",
          "Breadcrumb 移动端标签改为 shrink-0 + 横向滚动，不再截断；链接点击高度提升至 24px。",
          "DateInput / SchemaForm 日期时间控件补齐 aria-label；FileUpload 拖拽区支持 ariaLabel / label 与本地化回退名称。",
          "DataTable 展开与拖拽手柄、JsonViewer 折叠箭头、ColorInput 取色触发、EmptyState 行内操作、TagTabItem 关闭、Alert 关闭按钮扩大点击热区而不改变视觉尺寸。",
          "DateTime 分段输入隐藏逗号分隔符，统一展示为空格分隔；Kanban 拖拽高亮改为 ring-inset；AppLauncher / ShellDesktopTopNav 焦点环内嵌避免裁切。",
        ],
      },
      {
        title: "组件展示页",
        icon: "i-lucide-layout-template",
        items: [
          "6 个实例画廊统一区块样式与间距：GallerySection 圆角卡片 + 主题色标题条，页面根间距统一为 space-y-5。",
          "表单画廊：控件按需限宽、DateInput 补齐月 / 季 / 年粒度示例、各表单区块增加提交内联反馈。",
          "反馈画廊：LoadingOverlay 增加开关与三形态 / 整屏演示，Result 补齐失败态。",
          "数据画廊：QrCode 四例补齐说明标签，List 增加 bordered，垂直 Steps 改为独立可交互。",
          "设计系统画廊：ToolbarBand 状态筛选补齐占位与可访问名称，StatStrip 增加加载态切换，LoadingSkeleton 五形态独立预览。",
        ],
      },
    ],
  },
  {
    version: "0.1.0",
    date: "2026-12-22",
    summary:
      "通用组件补齐至 99 个：日期时间、树形 / 穿梭 / 级联 / 虚拟下拉、看板、通知与命令面板；DataTable 新增合计行、列宽拖拽、行排序与无依赖 xlsx 导出。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.1.0",
    groups: [
      {
        title: "新增组件",
        icon: "i-lucide-plus",
        items: [
          "表单：DateInput / DateRangeInput / DateTimeInput / DateTimeRangeInput / TimeInput / MonthPicker / YearPicker / FormDrawer / TreeSelect / TreeTransfer / Transfer / Cascader / AutoComplete / VirtualSelect / PinInput / PasswordInput / ColorInput / CountdownButton。",
          "数据：Kanban 看板支撑列内与跨列拖拽排序；DataTable 列筛选新增 date / dateRange 类型。",
          "设计与布局：Pagination、Segmented、Center、AspectRatio。",
          "反馈与导航：Notification（notify / notifySuccess 等编程式通知队列，TagTagRoot 默认挂载宿主）、ContextMenu、CommandPalette。",
        ],
      },
      {
        title: "DataTable 增强",
        icon: "i-lucide-table-2",
        items: [
          "合计行：列级 summary 支持 sum / avg / count / min / max 或自定义函数，summaryLabel 配置首列文案。",
          "列宽拖拽：columnResize / 单列 resizable 开启，v-model:column-sizing 读写列宽。",
          "行拖拽排序：rowDraggable 首列附加拖拽手柄，完成时抛出 row-reorder。",
          'xlsx 导出：exportFormat="xlsx" 使用无依赖 SpreadsheetML + ZIP 生成工作簿。',
        ],
      },
      {
        title: "示例与文档",
        icon: "i-lucide-book-open",
        items: [
          "demo：部门表单改用 TreeSelect（排除自身及后代），角色权限矩阵新增 Segmented 视图切换（分组矩阵 / 穿梭框），登录页改用 PasswordInput，系统设置品牌色改用 ColorInput 并在保存后触发 notifySuccess。",
          "demo：用户筛选接入 DateInput，表格行操作接入 ContextMenu。",
          "文档站补齐全部新组件演示与可复制代码，大页面拆分到 src/data/snippets；Skills 同步新增组件用法与模块索引。",
        ],
      },
      {
        title: "工程",
        icon: "i-lucide-gauge",
        items: [
          "CLI 模板依赖升级：Vue 3.5.48、Vue Router 5.7.6、Pinia 4.1.1、@nuxt/ui 4.13.3、vue-tsc 3.4.3、Vite+ 1.11.1（内核 8.4.4001）。",
          "组件内部逻辑抽离：useUploadTasks / useTreeData / dataTableModel / useShellScroll / useDesignerShortcuts；CLI 模板说明抽到 template-readmes.mjs。",
          "体积预算上调至 192 KB（组件合计 156 chunk / 189.6 KB）。",
        ],
      },
      {
        title: "修复",
        icon: "i-lucide-wrench",
        items: [
          'DateTimeInput 回传 CalendarDateTime 时被当作非法值输出空串，修复后正确输出 YYYY-MM-DDTHH:mm（含 format="space"）。',
          "DateTimeInput / DateTimeRangeInput 弹层内提供日历选日期与时 / 分列选时间；日期时间统一为紧凑的 YYYY-MM-DD, HH:mm（24 小时制）展示，占位符改为英文 yyyy-mm-dd。",
          "Tree / TreeSelect 的 v-model 统一按节点 key 双向回写，触发区正确回显标签；点击展开箭头不再误选中节点或关闭弹层。",
        ],
      },
    ],
  },
  {
    version: "0.0.8",
    date: "2026-12-21",
    summary:
      "完整示例去 demo 中间层：目录按业务域拍平、页面去 Page 后缀并按 auth / portal / admin 分组；同步加固测试稳定性与发布流程。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.0.8",
    groups: [
      {
        title: "改进",
        icon: "i-lucide-sliders-horizontal",
        items: [
          "tagtag example vue|nuxt 生成的完整示例不再保留 demo 中间层：按业务目录拍平到 src/{pages,layouts,stores,components,composables,data,config} 与 app/{views,layouts,shells,stores,components,composables,data,config}，app/pages 仅保留文件路由薄包装。",
          "页面去掉冗余的 Page 后缀并按 auth / portal / admin 分域；本地导入改写为 @/ 与 ~/ 别名，生成期校验禁止残留 demo 路径并校验全部本地导入可解析。",
          "init 轻量模板页面命名同步统一为 Home / Login / Dashboard / Users / Departments / Menus / Settings。",
          "后台构建细分 vue / reka / nuxt / ui / vendor 分组，消除 >1000 kB 的 chunk 警告。",
        ],
      },
      {
        title: "工程",
        icon: "i-lucide-gauge",
        items: [
          "新增 check:examples:build，在 CI 中用本地依赖实际构建 examples/vue 与 examples/nuxt，防止生成结果无法构建。",
          "MessageProvider 测试改为轮询断言，消除 Node 22 慢 runner 下的时序抖动；重新生成 3 张过期的视觉回归基线。",
          "Release 工作流支持按包重发与同步 npm dist-tag，补齐 Post-release 冒烟与版本一致性校验。",
        ],
      },
    ],
  },
  {
    version: "0.0.7",
    date: "2026-12-21",
    summary:
      "兼容层收口与健壮性加固：移除全局兼容门面与 Pro 许可证遗留，统一到运行时上下文；Core / UI / Pro 的边界输入与浏览器 API 全面加固。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.0.7",
    groups: [
      {
        title: "破坏性变更",
        icon: "i-lucide-triangle-alert",
        items: [
          "BREAKING：@tagjs/core 移除 ./http（http、request、getToken / setToken、拦截器、onUnauthorized）与 services/message（message、connectMessageDriver 等）兼容门面，改用 createTagTag() / useTagTag() 上的 http、messages、getToken()；同时移除 configureTagTag、useTagTagConfig、resetTagTagConfig 与 registerAffix。",
          "BREAKING：@tagjs/ui/vue 不再再导出 configureTagTag / useTagTagConfig，createTagTagApp() 新增 tagtag 上下文；@tagjs/ui/nuxt 不再注入 configureTagTag 兼容层，自动导入改为 useTagTag。",
          "BREAKING：@tagjs/pro 删除根入口及 useLicenseStore / parseLicenseKey / PRO_FEATURES 等许可证工具，仅保留 designer / flow 子入口；CLI 模板改用运行时上下文并删除 validateName 兼容别名。",
        ],
      },
      {
        title: "加固",
        icon: "i-lucide-shield-check",
        items: [
          "尺寸、索引、分页、进度、文件数量、坐标、历史步数等数值按有限值归一化；浏览器 API 缺失（cancelAnimationFrame、scrollBy、scrollIntoView、getComputedStyle、matchMedia、MutationObserver、clipboard、structuredClone）时安全降级。",
          "HTTP 重试退避归一化并限制指数上限；请求缓存容量与 TTL 非法值回退；会话 / 登出竞态、消息总线异常与相对时间非法日期不再逃逸。",
          "设计器与流程画布：historyLimit / editWindowMs 归一化，节点与连线非有限坐标归零，移动 / 复制 / 字段插入索引对 NaN / Infinity 安全。",
          "未知 tone / status / mode、非法 CSS 选择器、损坏持久化数据与循环引用 JSON 均回退安全默认值。",
        ],
      },
      {
        title: "工程",
        icon: "i-lucide-gauge",
        items: [
          "依赖安全覆盖修复传递依赖漏洞，新增 audit 脚本与每周审计工作流；Check / Test 接入 Node 22 / 24 双版本矩阵；Core / Pro 接入覆盖率门禁。",
          "新增 verify:release 与发布后校验工作流；check:versions 校验模板版本表与根 catalog 一致；新增 Dependabot 配置。",
          "文档站补齐路由级 SEO 元信息、sitemap.xml 与 noindex 404，静态部署增加安全头与指纹资源缓存。",
        ],
      },
      {
        title: "修复",
        icon: "i-lucide-wrench",
        items: [
          "修复后台 / 门户数据闭环与一致性：部门成环校验、角色 / 用户 / 菜单联动、门户任务与应用详情数据。",
          "修复 CI dry-run 误触发发布后校验与版本发布 PR 的 changeset 校验；文档与 Skills 清理已删除 API 引用。",
        ],
      },
    ],
  },
  {
    version: "0.0.6",
    date: "2026-12-19",
    summary:
      "组件与工程双收口：P2 组件全部落地，CLI 收敛为三个轻量模板并用 example 拉取完整实例，后台新增 / 编辑 / 详情页独立化。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.0.6",
    groups: [
      {
        title: "新增",
        icon: "i-lucide-sparkles",
        items: [
          "P2 组件补齐：List / VirtualList、Calendar、Image / ImagePreview、AvatarGroup、Anchor、Affix、Tour、DiffViewer、Cropper；Tree 支持拖拽排序，FileUpload 支持图片裁剪，补充 Mock 适配器。",
          "BREAKING：CLI 新增 tagtag example vue|nuxt，通过 giget 按发布标签拉取仓库 examples/vue、examples/nuxt 完整实例；init 只保留 blank / vue / nuxt 三个轻量模板，vue-full / nuxt-full 改为迁移提示。",
          "后台与门户体验：admin / nuxt 的新增、编辑与查看详情改为独立路由页面并重新设计视觉；菜单管理新增 IconPicker 图标选择器；Nuxt 补齐门户路由与鉴权守卫。",
        ],
      },
      {
        title: "改进",
        icon: "i-lucide-sliders-horizontal",
        items: [
          "完整示例与 apps/admin、apps/nuxt、@tagjs/demo 同源，pnpm gen:examples / check:examples 校验快照与可移植性；版本提升时自动同步 FRAMEWORK_VERSION 与示例依赖。",
          "新组件接入 API 参考自动生成、文档演示、Skills 与路线图；文档站 CLI 页同步三模板与完整示例说明。",
        ],
      },
      {
        title: "修复",
        icon: "i-lucide-wrench",
        items: [
          "Nuxt 鉴权中间件对齐 core 路由守卫，修复失效令牌重定向环与权限校验；图标选择器使用完整 i-lucide-* 图标名，确保 Nuxt 图标本地打包。",
          "移除误跟踪的 apps/admin/public/favicon.miora 并忽略 *.miora，避免系统缩略图缓存进入静态产物。",
        ],
      },
    ],
  },
  {
    version: "0.0.5",
    date: "2026-12-18",
    summary:
      "@tagjs/pro 首次公开发布；接入 API 参考自动生成与 Changesets 版本流程，补齐组件文案 i18n 并收紧体积预算。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.0.5",
    groups: [
      {
        title: "新增",
        icon: "i-lucide-sparkles",
        items: [
          "@tagjs/pro 开源发布：解除 private，补齐发布元数据，设计器属性面板拆分为 8 个子组件并提取容器元数据模块。",
          "API 参考自动生成：pnpm gen:api 从组件源码解析 props / emits / slots，生成 docs/API.md 与文档站可搜索的 /docs/api 页面；pnpm check:api 校验漂移。",
          "Changesets 版本流程：接入 @changesets/cli 与 GitHub changelog，新增版本 PR 与 PR 状态检查工作流。",
        ],
      },
      {
        title: "改进",
        icon: "i-lucide-sliders-horizontal",
        items: [
          "组件文案 i18n 补全（schema、fileUpload、shell、request 等），新增 en-US 切换回归测试。",
          "AppShell 页脚支持随语言环境切换默认文案。",
          "文档站首页拆分为 9 个板块组件，降低单文件复杂度。",
          "CLI 模板快照改为目录自动发现，并新增 pnpm check:templates 门禁。",
        ],
      },
      {
        title: "性能",
        icon: "i-lucide-gauge",
        items: [
          "@tagjs/ui 与 @tagjs/pro 构建启用 minify：UI 组件总 gzip 由 178.3 KB 降至 114.7 KB（106 chunks），最大 chunk 由 7.2 KB 降至 5.1 KB。",
          "体积预算收紧为：组件合计 ≤ 132 KB、单 chunk ≤ 7 KB。",
        ],
      },
    ],
  },
  {
    version: "0.0.4",
    date: "2026-12-16",
    summary:
      "脚手架一致性补丁：修复独立项目消费 @tagjs/ui 源码时 U* 组件不被自动导入、整页布局塌陷的问题，补齐抽屉与侧栏高度滚动，模板快照改为目录自动发现并在发布前自动同步。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.0.4",
    groups: [
      {
        title: "修复",
        icon: "i-lucide-wrench",
        items: [
          "生成的 vue-full / nuxt-full 项目外壳、侧栏与卡片大面积不渲染，控制台报 Failed to resolve component: UButton / UIcon / UTooltip。",
          "根因是独立项目经 development 条件消费 node_modules 内源码，而 Nuxt UI 自动导入默认排除 node_modules；ui() 现在默认把 @tagjs/ui、@tagjs/core 并入 scanPackages。",
          "ShellNavList 的 drawer 变体补 min-h-0，内容超长时正常收缩与滚动。",
          "Drawer 主体补 h-full min-h-0，修复高度塌陷与内容无法滚动。",
        ],
      },
      {
        title: "改进",
        icon: "i-lucide-sliders-horizontal",
        items: [
          "sync-templates.mjs 由硬编码文件清单改为目录自动发现 + 忽略清单，新增页面与组件无需手工登记。",
          "@tagjs/cli 新增 prepack，发布前自动重建 vue-full / nuxt-full 快照；根仓库新增 pnpm gen:templates。",
          "生成项目的 @tagjs/core / @tagjs/ui 依赖范围由 FRAMEWORK_VERSION 统一为 ^0.0.4。",
        ],
      },
      {
        title: "文档",
        icon: "i-lucide-book-open",
        items: [
          "根 README、UI-INTEGRATION 与 cli / ui 包 README、文档站 CLI 与快速开始页新增 pnpm 11+ minimumReleaseAge 提示。",
          "提示不写死版本号，统一说明「需立即使用新版请显式指定版本」；发布说明归档到 docs/release-notes/0.0.4。",
        ],
      },
    ],
  },
  {
    version: "0.0.3",
    date: "2026-12-15",
    summary:
      "脚手架与跨平台体验版本：CLI 扩展到五个模板，轻量模板补齐可登录后台；集中修复 Windows / macOS 初始化、pnpm 构建审批与 doctor 自检问题。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.0.3",
    groups: [
      {
        title: "新增",
        icon: "i-lucide-sparkles",
        items: [
          "@tagjs/cli 新增 vue-full / nuxt-full 完整实例模板，分别等同 apps/admin 与 apps/nuxt，生成后可直接运行。",
          "轻量 vue / nuxt 模板升级为可登录后台：概览、用户、部门、菜单、系统设置，内置本地鉴权与演示数据。",
          "init 支持交互式模板选择（非 TTY 默认 blank）；doctor 支持 --json 与指定目录，检查入口 / 样式 / 插件 / 挂载点 / 版本一致性。",
          "生成项目写入 packageManager 与 pnpm-workspace.yaml（含 allowBuilds），默认忽略 .env。",
        ],
      },
      {
        title: "改进",
        icon: "i-lucide-sliders-horizontal",
        items: [
          "路径统一改用 fileURLToPath（apps/admin、apps/docs、scripts/clean.mjs），修复 Windows 盘符与百分号编码路径。",
          "初始化校验 Node ≥ 22.22.3；生成依赖范围由 FRAMEWORK_VERSION 统一为 ^0.0.3，模板快照由 sync-templates 校验。",
          "apps/admin 与 apps/nuxt 样式入口补扫 @tagjs/demo，修复仪表盘图表类名未生成导致的透明柱。",
          "CLI 目标路径校验更严格：Windows 保留名、尾部点、文件冲突与 workspace 子目录均给出可读处理。",
        ],
      },
      {
        title: "修复",
        icon: "i-lucide-wrench",
        items: [
          "Windows 初始化白屏：路径解析与 Tailwind @source 重写改为跨平台写法。",
          "pnpm 11+ 的 ERR_PNPM_IGNORED_BUILDS（vue-demi）：生成的 pnpm-workspace.yaml 放行 vue-demi 与 esbuild。",
          "--no-install 的下一步补回安装命令，主动跳过安装不再以失败退出；生成的 package.json 键顺序符合 oxfmt。",
          "doctor 不再误报 workspace 提升依赖，已安装 peer 不要求重复声明；不可读文件报告问题而非崩溃。",
          "拒绝 Windows 保留名、node_modules 与尾部点；--pm / -t 传入 constructor 等原型链名称时正确报错。",
        ],
      },
      {
        title: "文档",
        icon: "i-lucide-book-open",
        items: [
          "CLI 文档与 README 同步五个模板、交互选择与 doctor --json；示例输出对齐 0.0.3。",
          "文档站更新日志、路线图与搜索索引同步；发布说明归档到 docs/release-notes/0.0.3。",
        ],
      },
    ],
  },
  {
    version: "0.0.2",
    date: "2026-12-15",
    summary:
      "架构级重构：应用运行时上下文、外壳与列表页组合式、共享演示包与可注入适配器；CLI 重写三模板并补齐 doctor 自检。本版本含公开 API 破坏性调整，详见版本说明。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.0.2",
    groups: [
      {
        title: "破坏性变更",
        icon: "i-lucide-triangle-alert",
        items: [
          "移除 TAG_AFFIX：改由应用声明 createTagTag({ affix }) 或调用 registerAffix(scope, tab)。",
          "DEMO_ADMIN_MENU / DEMO_PORTAL_MENU 移出主入口，改从 @tagjs/core/demo 导入。",
          "移除侧栏宽度键常量；存储键统一为 ${storagePrefix}:shell:${scope}:sidebar-*，首次读取自动迁移旧键。",
          "默认根组件改为 TagTagRoot（自动语言包 + MessageProvider）；手动装配需自行挂载 MessageProvider。",
          "@tagjs/ui 的 tailwindcss 与 @nuxt/kit 改为可选 peerDependencies。",
        ],
      },
      {
        title: "新增",
        icon: "i-lucide-sparkles",
        items: [
          "@tagjs/core 新增 createTagTag 应用运行时上下文（配置 / HTTP / 消息 / i18n / 请求缓存 / 401 订阅 / 鉴权与菜单适配器 / 固定标签）。",
          "新增 createHttpClient、createPersistedState、createRequestGate、patchTagTagConfig 与 demo / HTTP 鉴权适配器、菜单适配器 ensureLoaded。",
          "@tagjs/ui 新增 useShellLayout、useListPage 与内置根组件 TagTagRoot；@tagjs/ui/vue 新增 createTagTagApp 一键装配。",
          "@tagjs/cli 重写为 blank / vue / nuxt 三模板；doctor 支持指定目录、JSON 输出与入口 / 引擎 / 版本检查。",
        ],
      },
      {
        title: "改进",
        icon: "i-lucide-sliders-horizontal",
        items: [
          "外壳装配统一到 useShellLayout；持久化统一走 createPersistedState（校验、跨标签同步、损坏回落）。",
          "http(path) 与 http.get/post/... 共用拦截器、令牌与重试策略；401 支持多订阅。",
          "组件与公开导出由 components-manifest.ts 单一真源生成，解析器与 Nuxt 模块不再正则解析源码。",
          "抽取 @tagjs/demo 共享包，admin 与 nuxt 示例共用页面 / 外壳 / 数据；Nuxt 页面改为薄包装，删除约 5000 行重复。",
          "setUiLocale 联动 core i18n；Nuxt 模块生成插件创建应用上下文并保持 useTagTagConfig 兼容读取。",
        ],
      },
      {
        title: "修复",
        icon: "i-lucide-wrench",
        items: [
          "品牌设置运行期即时生效并跨刷新保留（patchTagTagConfig 更新当前上下文，demo 品牌页改用 useTagTag().config）。",
          "CLI 的 Nuxt 模板根组件补齐 zh_cn 语言包与 MessageProvider，布局可读取到应用配置。",
          "Chart 扩展模块类型与 DataTableToolbar 测试挂载类型修复。",
        ],
      },
      {
        title: "文档",
        icon: "i-lucide-book-open",
        items: [
          "ARCHITECTURE、UI-INTEGRATION、BUILD-AND-BOOTSTRAP 与各包 README 同步新上下文、适配器与 useListPage 说明。",
          "文档站新增更新日志页与 Cloudflare Workers 部署文档，接入示例切换 TagTagRoot / createTagTagApp。",
        ],
      },
    ],
  },
  {
    version: "0.0.1",
    date: "2026-12-15",
    summary:
      "首个公开版本：企业级 Vue 3 / Nuxt 4 组件库、外壳与六大组件域、主题令牌、本地化与发布流程。",
    link: "https://github.com/tagtag-dev/ui/tree/main/docs/release-notes/0.0.1",
    groups: [
      {
        title: "组件库",
        icon: "i-lucide-layout-grid",
        items: [
          "外壳：AppShell、导航、标签栏、启动器、搜索面板、通知与用户菜单。",
          "设计系统、表单、数据展示、反馈、布局与导航六大组件域同步落地。",
        ],
      },
      {
        title: "主题与本地化",
        icon: "i-lucide-palette",
        items: [
          "封装 Nuxt UI 语义令牌，明暗模式与主题预设可持久化。",
          "内置 zh-CN / en-US 语言包，提供 setUiLocale / getUiLocale 与局部覆盖。",
        ],
      },
      {
        title: "工程与发布",
        icon: "i-lucide-shield-check",
        items: [
          "拆分为 @tagjs/core、@tagjs/ui 与 @tagjs/cli 三个包。",
          "CI 覆盖 check / test / build / pack / e2e / visual，发布 workflow 支持 dry-run 与 npm provenance。",
        ],
      },
      {
        title: "文档与示例",
        icon: "i-lucide-book-open",
        items: [
          "文档站上线：全局搜索、章节深链与响应式目录。",
          "Vue 3 与 Nuxt 4 两套在线示例站，可直接对照路由、主题与组件用法。",
        ],
      },
    ],
  },
];
</script>

<template>
  <PageTitle
    title="更新日志"
    description="按版本记录 @tagjs 四包（core / ui / pro / cli）的功能、修复与工程变更；发布前请同步 packages 与本站版本号。"
    action-to="/docs/roadmap"
    action-label="查看路线图"
  />

  <div class="mt-8 space-y-10">
    <Alert
      tone="primary"
      :title="`当前版本 ${SITE.version}`"
      description="@tagjs/core、@tagjs/ui、@tagjs/pro、@tagjs/cli 四包版本保持同步，发布说明以本页与仓库 docs/release-notes 为准。"
    />

    <section v-for="release in releases" :key="release.version" class="docs-anchor space-y-4">
      <div class="flex flex-wrap items-center gap-2">
        <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
          v{{ release.version }}
        </h2>
        <UBadge v-if="release.latest" color="primary" variant="subtle" size="xs">最新</UBadge>
        <span class="font-mono text-xs text-dimmed">{{ release.date }}</span>
        <UButton
          v-if="release.link"
          :to="release.link"
          target="_blank"
          rel="noopener noreferrer"
          color="neutral"
          variant="ghost"
          size="xs"
          icon="i-lucide-arrow-up-right"
          label="版本说明"
          class="ml-auto"
        />
      </div>

      <p class="text-sm leading-relaxed text-muted">{{ release.summary }}</p>

      <Grid :columns="1" :md="2" :gap="4" align="start">
        <DataPanel
          v-for="group in release.groups"
          :key="group.title"
          padding="md"
          class="rounded-none"
        >
          <div class="flex items-center gap-2">
            <span class="grid size-7 place-items-center rounded-none bg-elevated text-muted">
              <UIcon :name="group.icon" class="size-4" />
            </span>
            <h3 class="text-sm font-semibold text-highlighted">{{ group.title }}</h3>
            <span class="ml-auto font-mono text-11 text-dimmed">{{ group.items.length }}</span>
          </div>
          <ul class="mt-3 space-y-2">
            <li
              v-for="item in group.items"
              :key="item"
              class="flex items-start gap-2 text-sm leading-relaxed text-muted"
            >
              <UIcon name="i-lucide-dot" class="mt-0.5 size-4 shrink-0 text-dimmed" />
              <span>{{ item }}</span>
            </li>
          </ul>
        </DataPanel>
      </Grid>
    </section>
  </div>
</template>
