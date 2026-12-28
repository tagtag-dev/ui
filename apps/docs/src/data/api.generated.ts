/* 此文件由 scripts/gen-api.mjs 根据组件源码自动生成，请勿手改。 */

export interface ApiMember {
  name: string;
  type: string;
  optional: boolean;
  description: string;
  default?: string;
}

export interface ApiComponent {
  name: string;
  source: string;
  props: ApiMember[];
  emits: ApiMember[];
  slots: ApiMember[];
}

export const API_COMPONENTS: ApiComponent[] = [
  {
    "name": "AppShell",
    "source": "packages/ui/src/components/AppShell.vue",
    "props": [
      {
        "name": "scroll",
        "type": "\"contained\" | \"document\"",
        "optional": false,
        "description": "contained：整屏固定、内容区独立滚动（后台）；document：文档流、窗口滚动（门户）。"
      },
      {
        "name": "brand",
        "type": "ShellBrand",
        "optional": false,
        "description": ""
      },
      {
        "name": "nav",
        "type": "ShellNav",
        "optional": false,
        "description": ""
      },
      {
        "name": "sidebar",
        "type": "ShellSidebarConfig",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "showSidebar",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "tabsScope",
        "type": "\"admin\" | \"portal\"",
        "optional": false,
        "description": ""
      },
      {
        "name": "pageTitle",
        "type": "string",
        "optional": false,
        "description": ""
      },
      {
        "name": "mobileSubtitle",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "launcher",
        "type": "LauncherConfig",
        "optional": false,
        "description": ""
      },
      {
        "name": "user",
        "type": "ShellUserConfig",
        "optional": false,
        "description": ""
      },
      {
        "name": "search",
        "type": "ShellSearchConfig",
        "optional": false,
        "description": ""
      },
      {
        "name": "breadcrumb",
        "type": "ShellBreadcrumb",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "backTarget",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "crossLink",
        "type": "TagTagLinkTarget",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "topNav",
        "type": "ShellTopNav",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "glow",
        "type": "\"always\" | \"unless-flush\"",
        "optional": true,
        "description": "",
        "default": "\"always\""
      },
      {
        "name": "contentMaxWidth",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "footer",
        "type": "{ left: string; right: string }",
        "optional": true,
        "description": "",
        "default": "undefined"
      }
    ],
    "emits": [],
    "slots": [
      {
        "name": "default",
        "type": "() => unknown",
        "optional": true,
        "description": "默认插槽：外部框架（如 Nuxt `<NuxtPage>`）自带路由出口时，用它替代内置 `RouteTransition`。"
      },
      {
        "name": "mobile-brand",
        "type": "() => unknown",
        "optional": true,
        "description": ""
      },
      {
        "name": "drawer-brand",
        "type": "() => unknown",
        "optional": true,
        "description": ""
      },
      {
        "name": "drawer-extras",
        "type": "() => unknown",
        "optional": true,
        "description": ""
      },
      {
        "name": "header-actions",
        "type": "() => unknown",
        "optional": true,
        "description": ""
      },
      {
        "name": "header-user",
        "type": "() => unknown",
        "optional": true,
        "description": ""
      }
    ]
  },
  {
    "name": "AppLauncher",
    "source": "packages/ui/src/components/AppLauncher.vue",
    "props": [
      {
        "name": "apps",
        "type": "TagTagModule[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "activeKey",
        "type": "string",
        "optional": false,
        "description": ""
      },
      {
        "name": "recentApps",
        "type": "TagTagModule[]",
        "optional": true,
        "description": "",
        "default": "() => []"
      },
      {
        "name": "switchTo",
        "type": "{ label: string; icon: string; to: string }",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "browseApps",
        "type": "{ label: string; to: string }",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      }
    ],
    "emits": [
      {
        "name": "select",
        "type": "[key: string]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "trigger",
        "type": "() => unknown",
        "optional": true,
        "description": "触发启动器的元素（按钮等）。"
      }
    ]
  },
  {
    "name": "BrandMark",
    "source": "packages/ui/src/components/BrandMark.vue",
    "props": [],
    "emits": [],
    "slots": []
  },
  {
    "name": "BrandTile",
    "source": "packages/ui/src/components/BrandTile.vue",
    "props": [
      {
        "name": "size",
        "type": "\"sm\" | \"md\"",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "lift",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "NotificationBell",
    "source": "packages/ui/src/components/NotificationBell.vue",
    "props": [
      {
        "name": "size",
        "type": "\"sm\" | \"md\"",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "grow",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "items",
        "type": "NotificationInput[]",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "categoryLabels",
        "type": "Partial<Record<CategoryFilter, string>>",
        "optional": true,
        "description": "覆盖分类页签文案（默认中文，接入 i18n 时传入）。",
        "default": "() => ({})"
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "ShellNavList",
    "source": "packages/ui/src/components/ShellNavList.vue",
    "props": [
      {
        "name": "sections",
        "type": "ShellNavSection[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "active",
        "type": "(to: string) => boolean",
        "optional": false,
        "description": ""
      },
      {
        "name": "collapsed",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "variant",
        "type": "\"sidebar\" | \"drawer\"",
        "optional": true,
        "description": "",
        "default": "\"sidebar\""
      },
      {
        "name": "ariaLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      }
    ],
    "emits": [
      {
        "name": "navigate",
        "type": "[to: string]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "ShellSearchPanel",
    "source": "packages/ui/src/components/ShellSearchPanel.vue",
    "props": [
      {
        "name": "groups",
        "type": "CommandPaletteGroup<CommandPaletteItem>[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "CommandPalette",
    "source": "packages/ui/src/components/CommandPalette.vue",
    "props": [
      {
        "name": "groups",
        "type": "CommandPaletteGroup<CommandPaletteItem>[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "shortcut",
        "type": "string",
        "optional": true,
        "description": "打开面板的快捷键，默认 `meta_k`。",
        "default": "\"meta_k\""
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "closeOnSelect",
        "type": "boolean",
        "optional": true,
        "description": "选中命令后自动关闭，默认 true。",
        "default": "true"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "select",
        "type": "[item: CommandPaletteItem]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "ShellUserMenu",
    "source": "packages/ui/src/components/ShellUserMenu.vue",
    "props": [
      {
        "name": "items",
        "type": "DropdownMenuItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "optional": false,
        "description": ""
      },
      {
        "name": "username",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "email",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "role",
        "type": "string",
        "optional": false,
        "description": ""
      },
      {
        "name": "collapsed",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "ariaLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "\"menu\" | \"panel\"",
        "optional": true,
        "description": "菜单 / 账户面板。",
        "default": "\"menu\""
      },
      {
        "name": "panelItems",
        "type": "ShellUserPanelItem[]",
        "optional": true,
        "description": "面板模式快捷入口。",
        "default": "() => []"
      },
      {
        "name": "logout",
        "type": "ShellUserPanelItem",
        "optional": true,
        "description": "面板模式底部退出项。",
        "default": "undefined"
      },
      {
        "name": "footer",
        "type": "string",
        "optional": true,
        "description": "面板模式底部品牌文案。",
        "default": "\"\""
      },
      {
        "name": "compact",
        "type": "boolean",
        "optional": true,
        "description": "紧凑触发：只显示头像与姓名，适合顶栏。",
        "default": "false"
      },
      {
        "name": "side",
        "type": "\"top\" | \"bottom\"",
        "optional": true,
        "description": "面板弹出方向；侧栏底部用 `top`，顶栏用 `bottom`。",
        "default": "\"top\""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "TabsBar",
    "source": "packages/ui/src/components/TabsBar.vue",
    "props": [
      {
        "name": "scope",
        "type": "TagTabScope",
        "optional": true,
        "description": "",
        "default": "\"admin\""
      },
      {
        "name": "inline",
        "type": "boolean",
        "optional": true,
        "description": "内嵌模式：嵌进外壳顶栏当弹性区用。",
        "default": "false"
      }
    ],
    "emits": [
      {
        "name": "refresh",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "ThemeSettingsButton",
    "source": "packages/ui/src/components/ThemeSettingsButton.vue",
    "props": [
      {
        "name": "grow",
        "type": "boolean",
        "optional": true,
        "description": "按钮撑满所处行（`flex-1`）。",
        "default": "false"
      },
      {
        "name": "sidebar",
        "type": "{ widthKey: string; defaultWidth: number; minWidth: number; maxWidth?: number; } | null",
        "optional": true,
        "description": "外壳侧栏配置：与侧栏右缘拖拽把手共用同一份宽度状态。",
        "default": "undefined"
      },
      {
        "name": "tabsScope",
        "type": "\"admin\" | \"portal\"",
        "optional": true,
        "description": "标签页 scope（仅用于无障碍文案）。",
        "default": "\"admin\""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "UserAvatar",
    "source": "packages/ui/src/components/UserAvatar.vue",
    "props": [
      {
        "name": "id",
        "type": "string | null",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "name",
        "type": "string | null",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "src",
        "type": "string | null",
        "optional": true,
        "description": "头像图片地址；加载失败时自动回退到首字。",
        "default": "\"\""
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "labelled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "PageHeader",
    "source": "packages/ui/src/components/ui/PageHeader.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "optional": false,
        "description": ""
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": ""
      },
      {
        "name": "back",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "size",
        "type": "\"md\" | \"sm\"",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "level",
        "type": "\"h1\" | \"h2\" | \"h3\"",
        "optional": true,
        "description": "标题渲染的语义标签，页面级默认 h1；嵌套预览时降为 h2 / h3。",
        "default": "\"h1\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": ""
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "back",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "description",
        "type": "() => unknown",
        "optional": true,
        "description": "标题下方的说明，替代 `description` 文案。"
      },
      {
        "name": "meta",
        "type": "() => unknown",
        "optional": true,
        "description": "标题与说明下方的附加信息。"
      },
      {
        "name": "actions",
        "type": "() => unknown",
        "optional": true,
        "description": "标题行右侧操作区。"
      }
    ]
  },
  {
    "name": "PageShell",
    "source": "packages/ui/src/components/ui/PageShell.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "optional": false,
        "description": ""
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": ""
      },
      {
        "name": "tabs",
        "type": "PageTabItem[]",
        "optional": true,
        "description": ""
      },
      {
        "name": "tab",
        "type": "string",
        "optional": true,
        "description": ""
      },
      {
        "name": "back",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "size",
        "type": "\"md\" | \"sm\"",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "level",
        "type": "\"h1\" | \"h2\" | \"h3\"",
        "optional": true,
        "description": "透传给 `PageHeader` 的标题层级，页面级默认 h1。",
        "default": "\"h1\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "透传给内部 `PageHeader` 的 `ui`。"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "back",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "update:tab",
        "type": "[value: string]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default",
        "type": "() => unknown",
        "optional": true,
        "description": "页面主体内容。"
      },
      {
        "name": "meta",
        "type": "() => unknown",
        "optional": true,
        "description": "标题行下方的附加信息。"
      },
      {
        "name": "actions",
        "type": "() => unknown",
        "optional": true,
        "description": "标题行右侧操作区。"
      }
    ]
  },
  {
    "name": "PageTabs",
    "source": "packages/ui/src/components/ui/PageTabs.vue",
    "props": [
      {
        "name": "items",
        "type": "PageTabItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "modelValue",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": ""
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "update:modelValue",
        "type": "[value: string]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "ToolbarBand",
    "source": "packages/ui/src/components/ui/ToolbarBand.vue",
    "props": [
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "refresh",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": ""
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "refresh",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "StatStrip",
    "source": "packages/ui/src/components/ui/StatStrip.vue",
    "props": [
      {
        "name": "items",
        "type": "StatItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": ""
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "StatusDot",
    "source": "packages/ui/src/components/ui/StatusDot.vue",
    "props": [
      {
        "name": "label",
        "type": "string",
        "optional": false,
        "description": ""
      },
      {
        "name": "tone",
        "type": "Tone",
        "optional": true,
        "description": "",
        "default": "\"idle\""
      },
      {
        "name": "variant",
        "type": "\"dot\" | \"pill\"",
        "optional": true,
        "description": "",
        "default": "\"dot\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": ""
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "DataPanel",
    "source": "packages/ui/src/components/ui/DataPanel.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": ""
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": ""
      },
      {
        "name": "padding",
        "type": "\"none\" | \"sm\" | \"md\"",
        "optional": true,
        "description": "",
        "default": "\"none\""
      },
      {
        "name": "level",
        "type": "\"h1\" | \"h2\" | \"h3\"",
        "optional": true,
        "description": "标题的语义层级，面板默认 h2；嵌套在页面标题下时按需降级。",
        "default": "\"h2\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写 `UCard`，写法与 Nuxt UI 一致。"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "EmptyState",
    "source": "packages/ui/src/components/ui/EmptyState.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "optional": false,
        "description": ""
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": ""
      },
      {
        "name": "icon",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"i-lucide-inbox\""
      },
      {
        "name": "actionLabel",
        "type": "string",
        "optional": true,
        "description": ""
      },
      {
        "name": "inline",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": ""
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "action",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "LoadingSkeleton",
    "source": "packages/ui/src/components/ui/LoadingSkeleton.vue",
    "props": [
      {
        "name": "rows",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "4"
      },
      {
        "name": "variant",
        "type": "\"stats\" | \"table\" | \"cards\" | \"detail\" | \"list\"",
        "optional": true,
        "description": "",
        "default": "\"table\""
      },
      {
        "name": "label",
        "type": "string",
        "optional": true,
        "description": "读屏播报的加载文案，默认取 i18n。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "KeyValueGrid",
    "source": "packages/ui/src/components/ui/KeyValueGrid.vue",
    "props": [
      {
        "name": "items",
        "type": "KeyValueItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "columns",
        "type": "1 | 2 | 3",
        "optional": true,
        "description": "",
        "default": "2"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": ""
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "ConfirmDialog",
    "source": "packages/ui/src/components/ui/ConfirmDialog.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "optional": false,
        "description": ""
      },
      {
        "name": "subtitle",
        "type": "string",
        "optional": true,
        "description": "标题下方副标题（留在 header），如操作对象名。",
        "default": "\"\""
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "confirmLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "cancelLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "danger",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "closeOnConfirm",
        "type": "boolean",
        "optional": true,
        "description": "异步确认场景设为 false，由宿主在成功后自行关闭。",
        "default": "true"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": ""
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "confirm",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "cancel",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "TablePagination",
    "source": "packages/ui/src/components/ui/TablePagination.vue",
    "props": [
      {
        "name": "total",
        "type": "number",
        "optional": false,
        "description": ""
      },
      {
        "name": "unitLabel",
        "type": "string",
        "optional": true,
        "description": ""
      },
      {
        "name": "sizeOptions",
        "type": "number[]",
        "optional": true,
        "description": ""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写：root / select / pagination。"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "Pagination",
    "source": "packages/ui/src/components/ui/Pagination.vue",
    "props": [
      {
        "name": "total",
        "type": "number",
        "optional": false,
        "description": ""
      },
      {
        "name": "unitLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "pageSizes",
        "type": "number[]",
        "optional": true,
        "description": "提供后显示每页条数选择器。",
        "default": "undefined"
      },
      {
        "name": "showTotal",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "showRange",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "simple",
        "type": "boolean",
        "optional": true,
        "description": "简洁模式：只显示上一页 / 页码文本 / 下一页。",
        "default": "false"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "Segmented",
    "source": "packages/ui/src/components/ui/Segmented.vue",
    "props": [
      {
        "name": "items",
        "type": "SegmentedItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "block",
        "type": "boolean",
        "optional": true,
        "description": "撑满容器宽度，各段等分。",
        "default": "false"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "change",
        "type": "[value: string | number]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "DataTable",
    "source": "packages/ui/src/components/ui/DataTable.vue",
    "props": [
      {
        "name": "columns",
        "type": "DataTableColumnTree[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "data",
        "type": "unknown[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "rowId",
        "type": "string",
        "optional": true,
        "description": "行主键字段，用于稳定选中态，默认按索引。",
        "default": "undefined"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "loadingMode",
        "type": "DataTableLoadingMode",
        "optional": true,
        "description": "加载态展示方式：`skeleton` 用骨架屏替换内容（默认）；`overlay` 在已有数据时保留旧数据并叠加遮罩， 刷新时不整块跳动。",
        "default": "\"skeleton\""
      },
      {
        "name": "loadingOverlayInteractive",
        "type": "boolean",
        "optional": true,
        "description": "`overlay` 模式下旧数据默认可交互；设为 `false` 时遮罩拦截交互。",
        "default": "true"
      },
      {
        "name": "error",
        "type": "string | Error | boolean | null",
        "optional": true,
        "description": "错误信息；设置后以结果页替代表格。",
        "default": "null"
      },
      {
        "name": "errorTitle",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "retryable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "total",
        "type": "number",
        "optional": true,
        "description": "数据总条数；传入后显示分页。",
        "default": "undefined"
      },
      {
        "name": "unitLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "pageSizeOptions",
        "type": "number[]",
        "optional": true,
        "description": "每页条数选项，默认 `[10, 20, 50, 100]`。",
        "default": "() => [...DEFAULT_PAGE_SIZE_OPTIONS]"
      },
      {
        "name": "paginate",
        "type": "boolean",
        "optional": true,
        "description": "本地分页：按 `page` / `pageSize` 切片 `data`；服务端分页保持 `false`。",
        "default": "false"
      },
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "表格上方标题。",
        "default": "\"\""
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "emptyTitle",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "emptyDescription",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "emptyIcon",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"i-lucide-inbox\""
      },
      {
        "name": "filteredEmptyTitle",
        "type": "string",
        "optional": true,
        "description": "存在列筛选且无结果时的标题，默认读 `uiConfig.dataTable.filteredEmptyTitle`。"
      },
      {
        "name": "filteredEmptyDescription",
        "type": "string",
        "optional": true,
        "description": "存在列筛选且无结果时的描述，默认读 `uiConfig.dataTable.filteredEmptyDescription`。"
      },
      {
        "name": "filteredEmptyIcon",
        "type": "string",
        "optional": true,
        "description": "存在列筛选且无结果时的图标，默认 `i-lucide-filter-x`。"
      },
      {
        "name": "selectable",
        "type": "boolean",
        "optional": true,
        "description": "首列显示复选框，配合 `v-model:row-selection`。",
        "default": "false"
      },
      {
        "name": "rowSelectable",
        "type": "boolean | ((row: unknown) => boolean)",
        "optional": true,
        "description": "行级勾选控制：传函数按原始行决定是否可选，默认全部可选。",
        "default": "undefined"
      },
      {
        "name": "sticky",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "expandable",
        "type": "boolean",
        "optional": true,
        "description": "每行都显示展开按钮，配合 `v-model:expanded` 与 `#expanded` 渲染详情行。",
        "default": "false"
      },
      {
        "name": "rowExpandable",
        "type": "boolean | ((row: unknown) => boolean)",
        "optional": true,
        "description": "行级展开控制：传函数按原始行决定是否可展开；默认 `expandable` 或存在子行。",
        "default": "undefined"
      },
      {
        "name": "selectAllFiltered",
        "type": "( context: DataTableSelectAllContext, ) => DataTableRowSelectionResult | Promise<DataTableRowSelectionResult>",
        "optional": true,
        "description": "选择全部筛选结果（含跨页）：本地模式自动选中全部筛选结果； 服务端模式可据此返回选中行 id 列表或选择状态。",
        "default": "undefined"
      },
      {
        "name": "getSubRows",
        "type": "DataTableSubRows",
        "optional": true,
        "description": "树形数据访问器：返回某行的子行；提供后按层级缩进并可展开。",
        "default": "undefined"
      },
      {
        "name": "loadChildren",
        "type": "DataTableLoadChildren",
        "optional": true,
        "description": "树形子行异步加载器：展开未加载子行的节点时调用，带行级加载态与失败重试。",
        "default": "undefined"
      },
      {
        "name": "expandStrategy",
        "type": "DataTableExpandStrategy",
        "optional": true,
        "description": "展开策略：`default` 独立展开；`all` 默认展开全部已加载节点；`accordion` 同时只展开一行。",
        "default": "\"default\""
      },
      {
        "name": "showExpandControls",
        "type": "boolean",
        "optional": true,
        "description": "工具栏显示“全部展开 / 全部收起”；树形表默认显示。",
        "default": "undefined"
      },
      {
        "name": "rowIndent",
        "type": "number",
        "optional": true,
        "description": "树形每层缩进像素。",
        "default": "20"
      },
      {
        "name": "rotateExpandedIcon",
        "type": "boolean",
        "optional": true,
        "description": "首列展开图标是否旋转 90 度表示展开，默认 `true`。",
        "default": "true"
      },
      {
        "name": "editable",
        "type": "boolean",
        "optional": true,
        "description": "开启单元格内联编辑（双击进入，回车保存，Esc 取消）。",
        "default": "false"
      },
      {
        "name": "editTrigger",
        "type": "\"click\" | \"dblclick\"",
        "optional": true,
        "description": "编辑触发方式，默认双击。",
        "default": "\"dblclick\""
      },
      {
        "name": "virtualize",
        "type": "boolean | Record<string, unknown>",
        "optional": true,
        "description": "开启虚拟滚动（自动测量行高，适合大列表）。",
        "default": "false"
      },
      {
        "name": "maxHeight",
        "type": "string",
        "optional": true,
        "description": "虚拟滚动容器最大高度，默认 `28rem`；全屏时由布局接管。",
        "default": "\"28rem\""
      },
      {
        "name": "virtualRowHeight",
        "type": "number",
        "optional": true,
        "description": "虚拟滚动行高估算（px）；不传时按密度取 40 / 52。",
        "default": "undefined"
      },
      {
        "name": "manualSorting",
        "type": "boolean",
        "optional": true,
        "description": "服务端排序：仅同步排序状态，不在本地重排。",
        "default": "false"
      },
      {
        "name": "manualFiltering",
        "type": "boolean",
        "optional": true,
        "description": "服务端筛选：仅同步列筛选状态（`v-model:column-filters`），不在本地过滤。",
        "default": "false"
      },
      {
        "name": "applyFilters",
        "type": "(filters: DataTableFilterState) => void | Promise<void>",
        "optional": true,
        "description": "服务端筛选桥接：表头筛选变化后调用（通常直接传 `useServerTable` 的 `applyFilters`）。 传入后由该回调原子地更新筛选条件、重置页码并取数，避免旧条件先发一次请求。",
        "default": "undefined"
      },
      {
        "name": "filterDebounce",
        "type": "number",
        "optional": true,
        "description": "服务端筛选桥接的输入防抖毫秒数，默认 `300`；`0` 关闭防抖。",
        "default": "300"
      },
      {
        "name": "showRefresh",
        "type": "boolean",
        "optional": true,
        "description": "工具栏显示刷新入口，点击后触发 `refresh` 事件（可对接 `useServerTable` 的 `reload`）。",
        "default": "false"
      },
      {
        "name": "showFullscreen",
        "type": "boolean",
        "optional": true,
        "description": "工具栏显示全屏切换。",
        "default": "false"
      },
      {
        "name": "storageKey",
        "type": "string",
        "optional": true,
        "description": "本地持久化密度 / 列显隐 / 固定列 / 列顺序 / 列宽 / 列筛选的键。",
        "default": "undefined"
      },
      {
        "name": "bordered",
        "type": "boolean",
        "optional": true,
        "description": "是否带容器边框与底色。",
        "default": "true"
      },
      {
        "name": "showSelectionBar",
        "type": "boolean",
        "optional": true,
        "description": "选中行后显示批量操作条，默认 `true`。",
        "default": "true"
      },
      {
        "name": "showSettings",
        "type": "boolean",
        "optional": true,
        "description": "工具栏显示列显隐 / 行高设置入口。",
        "default": "false"
      },
      {
        "name": "showExport",
        "type": "boolean",
        "optional": true,
        "description": "工具栏显示导出入口。",
        "default": "false"
      },
      {
        "name": "exportFormat",
        "type": "DataTableExportFormat",
        "optional": true,
        "description": "导出格式，默认 CSV；`xlsx` 使用内置的无依赖工作簿生成器。",
        "default": "\"csv\""
      },
      {
        "name": "exportScope",
        "type": "DataTableExportScope",
        "optional": true,
        "description": "导出范围，默认当前页；也可选全部筛选结果或选中行。",
        "default": "\"page\""
      },
      {
        "name": "exportFileName",
        "type": "string",
        "optional": true,
        "description": "导出文件名，默认取 `title`。",
        "default": "undefined"
      },
      {
        "name": "exportFn",
        "type": "(context: DataTableExportContext) => void | Promise<void>",
        "optional": true,
        "description": "自定义 / 服务端导出钩子；提供后跳过内置下载，由钩子负责生成或请求文件。",
        "default": "undefined"
      },
      {
        "name": "exporting",
        "type": "boolean",
        "optional": true,
        "description": "外部可控的导出加载态（与内部异步导出态叠加）。",
        "default": "false"
      },
      {
        "name": "summaryLabel",
        "type": "string",
        "optional": true,
        "description": "合计行首列文案，默认读 `uiConfig.dataTable.summary`。",
        "default": "undefined"
      },
      {
        "name": "summaryScope",
        "type": "DataTableSummaryScope",
        "optional": true,
        "description": "合计范围：`page` 仅汇总当前页（默认）；`all` 汇总全部筛选结果。",
        "default": "\"page\""
      },
      {
        "name": "columnResize",
        "type": "boolean",
        "optional": true,
        "description": "开启列宽拖拽调整（列上可用 `resizable` 单独覆盖）。",
        "default": "false"
      },
      {
        "name": "rowDraggable",
        "type": "boolean",
        "optional": true,
        "description": "开启行拖拽排序，通过 `row-reorder` 事件回传新顺序（以 `rowId` 语义描述落点）。",
        "default": "false"
      },
      {
        "name": "canDrop",
        "type": "DataTableCanDrop",
        "optional": true,
        "description": "行拖拽落点守卫：返回 `false` 或异步 resolve `false` 时禁止落位； 校验中目标行展示等待态，禁止目标展示禁用态且不触发 `rowReorder`。",
        "default": "undefined"
      },
      {
        "name": "stripe",
        "type": "boolean",
        "optional": true,
        "description": "斑马纹：奇数行使用浅底色区分。",
        "default": "false"
      },
      {
        "name": "hover",
        "type": "boolean",
        "optional": true,
        "description": "悬停高亮行，默认 `true`。",
        "default": "true"
      },
      {
        "name": "highlightCurrentRow",
        "type": "boolean",
        "optional": true,
        "description": "高亮当前行（点击行切换，配合 `v-model:current-row-key`），默认 `false`。",
        "default": "false"
      },
      {
        "name": "spanMethod",
        "type": "DataTableSpanMethod",
        "optional": true,
        "description": "表格级单元格合并方法；列级 `spanMethod` 优先。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写 `UTable`。",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": "合并到外层容器。"
      }
    ],
    "emits": [
      {
        "name": "retry",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "refresh",
        "type": "[]",
        "optional": false,
        "description": "点击工具栏刷新入口（或调用 `refresh()`）时触发，可直接绑定 `useServerTable` 的 `reload`。"
      },
      {
        "name": "export",
        "type": "[event: DataTableExportContext]",
        "optional": false,
        "description": "导出完成（内置下载或 `exportFn` 成功返回后触发），携带导出上下文。"
      },
      {
        "name": "cellEdit",
        "type": "[{ row: unknown; key: string; value: string | number | boolean | null }]",
        "optional": false,
        "description": "单元格编辑提交（值有变化时触发），由调用方决定如何写回数据源。"
      },
      {
        "name": "rowReorder",
        "type": "[event: DataTableRowReorderEvent]",
        "optional": false,
        "description": "行拖拽排序完成，`rows` 为按当前页 / 筛选结果重排后的新数组。"
      },
      {
        "name": "filterChange",
        "type": "[event: DataTableFilterChangeEvent]",
        "optional": false,
        "description": "表头筛选变更（结构化值）；`key` 为 `null` 表示清空全部筛选。"
      },
      {
        "name": "rowClick",
        "type": "[event: DataTableRowClickEvent]",
        "optional": false,
        "description": "行点击（交互控件内部的点击不触发）。"
      }
    ],
    "slots": [
      {
        "name": "toolbar",
        "type": "(props: { selectedRows: unknown[]; selectedRowKeys: string[]; selectedCount: number; clearSelection: () => void; }) => unknown",
        "optional": true,
        "description": "工具栏右侧自定义操作区。"
      },
      {
        "name": "selection",
        "type": "(props: { selectedRows: unknown[]; selectedRowKeys: string[]; selectedCount: number; clearSelection: () => void; }) => unknown",
        "optional": true,
        "description": "选中行后的批量操作区。"
      },
      {
        "name": "error",
        "type": "(props: { error: DataTableProps[\"error\"]; retry: () => void }) => unknown",
        "optional": true,
        "description": "错误态自定义内容。"
      },
      {
        "name": "footer",
        "type": "() => unknown",
        "optional": true,
        "description": "分页区。"
      },
      {
        "name": "empty",
        "type": "() => unknown",
        "optional": true,
        "description": "空数据态。"
      },
      {
        "name": "loading",
        "type": "() => unknown",
        "optional": true,
        "description": "加载态。"
      },
      {
        "name": "summary",
        "type": "(props: DataTableSummaryCellContext) => unknown",
        "optional": true,
        "description": "合计行单元格插槽：按单元格调用，可完全自定义汇总内容。"
      },
      {
        "name": "key",
        "type": "`${string}-summary`]: ((props: DataTableSummaryCellContext) => unknown) | undefined; /** 展开行内容，透传 `UTable` 的 `expanded` 插槽参数。 */ expanded?: (props: Record<string, unknown>) => unknown; /** 单元格插槽：`#<列 key>-cell`，参数为表格单元格上下文。 */ [key: `${string}-cell`]: (props: Record<string, any>) => unknown; /** 其余插槽原样转发给 `UTable`（如 `#caption`）。 */ [key: string]: ((...args: never[]) => unknown) | undefined;",
        "optional": false,
        "description": "指定列的合计单元格插槽：`#<列 key>-summary`。"
      }
    ]
  },
  {
    "name": "Breadcrumb",
    "source": "packages/ui/src/components/nav/Breadcrumb.vue",
    "props": [
      {
        "name": "items",
        "type": "BreadcrumbItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "separatorIcon",
        "type": "string",
        "optional": true,
        "description": "分隔符图标，默认由 Nuxt UI 按语言方向提供。",
        "default": "undefined"
      },
      {
        "name": "color",
        "type": "BreadcrumbColor",
        "optional": true,
        "description": "当前页的高亮色。",
        "default": "\"neutral\""
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "optional": true,
        "description": "尺寸档位：sm 更紧凑，适合外壳顶栏。",
        "default": "\"sm\""
      },
      {
        "name": "home",
        "type": "boolean | { label?: string; to?: string; icon?: string }",
        "optional": true,
        "description": "是否在最前面插入「首页」；传对象可自定义文案/图标/地址。",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "Anchor",
    "source": "packages/ui/src/components/nav/Anchor.vue",
    "props": [
      {
        "name": "items",
        "type": "AnchorItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "offsetTop",
        "type": "number",
        "optional": true,
        "description": "激活判定与定位预留的顶部偏移（px）。",
        "default": "0"
      },
      {
        "name": "target",
        "type": "string | HTMLElement",
        "optional": true,
        "description": "滚动容器选择器或元素；缺省监听窗口。",
        "default": "undefined"
      },
      {
        "name": "affix",
        "type": "boolean",
        "optional": true,
        "description": "是否吸顶展示（仅视觉）。",
        "default": "false"
      },
      {
        "name": "scrollIntoView",
        "type": "(element: HTMLElement) => void",
        "optional": true,
        "description": "自定义滚动定位行为。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "change",
        "type": "[key: string, item: AnchorItem]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "NavMenu",
    "source": "packages/ui/src/components/nav/NavMenu.vue",
    "props": [
      {
        "name": "items",
        "type": "NavMenuItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "optional": true,
        "description": "",
        "default": "\"horizontal\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "\"pill\" | \"link\"",
        "optional": true,
        "description": "",
        "default": "\"pill\""
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "optional": true,
        "description": "字号与内边距档位。",
        "default": "\"md\""
      },
      {
        "name": "align",
        "type": "\"start\" | \"center\" | \"end\" | \"between\"",
        "optional": true,
        "description": "横向时的整体对齐；`between` 把两侧内容推开。",
        "default": "\"start\""
      },
      {
        "name": "block",
        "type": "boolean",
        "optional": true,
        "description": "横向时让每一项等分宽度，适合页签式的二级导航。",
        "default": "false"
      },
      {
        "name": "surface",
        "type": "boolean",
        "optional": true,
        "description": "给导航加一层描边外壳，适合独立悬浮的顶部栏或侧栏。",
        "default": "false"
      },
      {
        "name": "collapsed",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "highlight",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "type",
        "type": "\"single\" | \"multiple\"",
        "optional": true,
        "description": "",
        "default": "\"multiple\""
      },
      {
        "name": "valueKey",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"value\""
      },
      {
        "name": "labelKey",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"label\""
      },
      {
        "name": "trailingIcon",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "externalIcon",
        "type": "boolean | string",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "tooltip",
        "type": "boolean",
        "optional": true,
        "description": "折叠态默认开启 tooltip，可显式关闭。",
        "default": "undefined"
      },
      {
        "name": "popover",
        "type": "boolean",
        "optional": true,
        "description": "折叠态带子项时默认改用浮层，可显式关闭。",
        "default": "undefined"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "as",
        "type": "string",
        "optional": true,
        "description": "根节点语义与读屏名称，默认 `nav` / 「导航」。",
        "default": "\"nav\""
      },
      {
        "name": "ariaLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "SplitPane",
    "source": "packages/ui/src/components/layout/SplitPane.vue",
    "props": [
      {
        "name": "direction",
        "type": "\"horizontal\" | \"vertical\"",
        "optional": true,
        "description": "分栏方向：horizontal = 左右，vertical = 上下。",
        "default": "\"horizontal\""
      },
      {
        "name": "defaultSize",
        "type": "number",
        "optional": true,
        "description": "初始尺寸（px）。",
        "default": "280"
      },
      {
        "name": "min",
        "type": "number",
        "optional": true,
        "description": "第一栏最小尺寸（px）。",
        "default": "180"
      },
      {
        "name": "max",
        "type": "number",
        "optional": true,
        "description": "第一栏最大尺寸（px），默认由容器与第二栏最小宽度决定。",
        "default": "undefined"
      },
      {
        "name": "minSecond",
        "type": "number",
        "optional": true,
        "description": "第二栏最小尺寸（px），保证拖动时不会把另一侧挤没。",
        "default": "180"
      },
      {
        "name": "resizable",
        "type": "boolean",
        "optional": true,
        "description": "是否可拖拽。",
        "default": "true"
      },
      {
        "name": "storageKey",
        "type": "string",
        "optional": true,
        "description": "宽度/高度持久化键；不传则不记忆。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "resize",
        "type": "[size: number]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default",
        "type": "() => unknown",
        "optional": true,
        "description": "第一栏内容。"
      },
      {
        "name": "second",
        "type": "() => unknown",
        "optional": true,
        "description": "第二栏内容。"
      }
    ]
  },
  {
    "name": "Stack",
    "source": "packages/ui/src/components/layout/Stack.vue",
    "props": [
      {
        "name": "direction",
        "type": "StackDirection",
        "optional": true,
        "description": "",
        "default": "\"vertical\""
      },
      {
        "name": "gap",
        "type": "SpaceSize",
        "optional": true,
        "description": "",
        "default": "4"
      },
      {
        "name": "align",
        "type": "StackAlign",
        "optional": true,
        "description": "",
        "default": "\"stretch\""
      },
      {
        "name": "justify",
        "type": "StackJustify",
        "optional": true,
        "description": "",
        "default": "\"start\""
      },
      {
        "name": "wrap",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "inline",
        "type": "boolean",
        "optional": true,
        "description": "渲染为 `inline-flex` 而非 `flex`。",
        "default": "false"
      },
      {
        "name": "as",
        "type": "string",
        "optional": true,
        "description": "渲染标签。",
        "default": "\"div\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": [
      {
        "name": "default",
        "type": "() => unknown",
        "optional": true,
        "description": "堆叠内容。"
      }
    ]
  },
  {
    "name": "Grid",
    "source": "packages/ui/src/components/layout/Grid.vue",
    "props": [
      {
        "name": "columns",
        "type": "GridColumns",
        "optional": true,
        "description": "",
        "default": "1"
      },
      {
        "name": "sm",
        "type": "GridColumns",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "md",
        "type": "GridColumns",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "lg",
        "type": "GridColumns",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "gap",
        "type": "SpaceSize",
        "optional": true,
        "description": "",
        "default": "4"
      },
      {
        "name": "colGap",
        "type": "SpaceSize",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "rowGap",
        "type": "SpaceSize",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "align",
        "type": "GridAlign",
        "optional": true,
        "description": "",
        "default": "\"stretch\""
      },
      {
        "name": "as",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"div\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": [
      {
        "name": "default",
        "type": "() => unknown",
        "optional": true,
        "description": "栅格单元。"
      }
    ]
  },
  {
    "name": "AuthLayout",
    "source": "packages/ui/src/components/layout/AuthLayout.vue",
    "props": [
      {
        "name": "mode",
        "type": "\"split\" | \"centered\"",
        "optional": true,
        "description": "split = 品牌面 + 表单面；centered = 单卡居中。",
        "default": "\"split\""
      },
      {
        "name": "brand",
        "type": "string",
        "optional": true,
        "description": "品牌名，用于默认品牌面板与页脚。",
        "default": "undefined"
      },
      {
        "name": "tagline",
        "type": "string",
        "optional": true,
        "description": "品牌名下方的一行小字。",
        "default": "undefined"
      },
      {
        "name": "brandEyebrow",
        "type": "string",
        "optional": true,
        "description": "品牌面眉题。",
        "default": "undefined"
      },
      {
        "name": "brandHeadline",
        "type": "string",
        "optional": true,
        "description": "品牌面主标题（纯视觉，不占用页面的 h1）。",
        "default": "undefined"
      },
      {
        "name": "brandDescription",
        "type": "string",
        "optional": true,
        "description": "品牌面说明。",
        "default": "undefined"
      },
      {
        "name": "features",
        "type": "AuthFeature[]",
        "optional": true,
        "description": "品牌面能力列表。",
        "default": "undefined"
      },
      {
        "name": "splitAt",
        "type": "\"md\" | \"lg\" | \"xl\"",
        "optional": true,
        "description": "品牌区出现的容器宽度阈值：md ≈ 42rem，lg ≈ 56rem，xl ≈ 64rem。",
        "default": "\"md\""
      },
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "maxWidth",
        "type": "\"sm\" | \"md\" | \"lg\" | \"xl\"",
        "optional": true,
        "description": "表单区最大宽度。",
        "default": "\"sm\""
      },
      {
        "name": "card",
        "type": "boolean",
        "optional": true,
        "description": "居中模式下是否渲染卡片外壳。",
        "default": "true"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "ScrollArea",
    "source": "packages/ui/src/components/layout/ScrollArea.vue",
    "props": [
      {
        "name": "direction",
        "type": "\"vertical\" | \"horizontal\" | \"both\"",
        "optional": true,
        "description": "滚动方向，默认纵向。",
        "default": "\"vertical\""
      },
      {
        "name": "scrollbar",
        "type": "\"thin\" | \"default\" | \"hidden\"",
        "optional": true,
        "description": "滚动条外观：细滚动条（默认）/ 默认 / 隐藏。",
        "default": "\"thin\""
      },
      {
        "name": "maxHeight",
        "type": "string",
        "optional": true,
        "description": "最大高度（CSS 值，如 `24rem`）。",
        "default": "undefined"
      },
      {
        "name": "maxWidth",
        "type": "string",
        "optional": true,
        "description": "最大宽度（CSS 值）。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "BackTop",
    "source": "packages/ui/src/components/layout/BackTop.vue",
    "props": [
      {
        "name": "target",
        "type": "string | HTMLElement",
        "optional": true,
        "description": "监听的滚动容器选择器或元素；缺省监听窗口。",
        "default": "undefined"
      },
      {
        "name": "threshold",
        "type": "number",
        "optional": true,
        "description": "出现阈值（像素），默认 240。",
        "default": "240"
      },
      {
        "name": "position",
        "type": "\"fixed\" | \"absolute\"",
        "optional": true,
        "description": "定位方式。",
        "default": "\"fixed\""
      },
      {
        "name": "right",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"1.5rem\""
      },
      {
        "name": "bottom",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"1.5rem\""
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "\"neutral\""
      },
      {
        "name": "variant",
        "type": "\"solid\" | \"soft\" | \"subtle\" | \"outline\" | \"ghost\" | \"link\"",
        "optional": true,
        "description": "",
        "default": "\"soft\""
      },
      {
        "name": "icon",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"i-lucide-arrow-up\""
      },
      {
        "name": "label",
        "type": "string",
        "optional": true,
        "description": "无障碍标签，默认读 `uiConfig.backTop.label`。",
        "default": "undefined"
      },
      {
        "name": "zIndex",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "40"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "Affix",
    "source": "packages/ui/src/components/layout/Affix.vue",
    "props": [
      {
        "name": "offsetTop",
        "type": "number",
        "optional": true,
        "description": "距视口顶部吸附的偏移（像素）；未设置 `offsetBottom` 时默认 0。",
        "default": "undefined"
      },
      {
        "name": "offsetBottom",
        "type": "number",
        "optional": true,
        "description": "距视口底部吸附的偏移（像素）；单独设置时优先于 `offsetTop`。",
        "default": "undefined"
      },
      {
        "name": "target",
        "type": "string | HTMLElement",
        "optional": true,
        "description": "监听的滚动容器选择器或元素；缺省监听窗口。",
        "default": "undefined"
      },
      {
        "name": "zIndex",
        "type": "number",
        "optional": true,
        "description": "固定层叠顺序，默认 20。",
        "default": "20"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "禁用吸附，恢复普通文档流。",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "change",
        "type": "[affixed: boolean]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default",
        "type": "(props: { affixed: boolean }) => unknown",
        "optional": true,
        "description": ""
      }
    ]
  },
  {
    "name": "Watermark",
    "source": "packages/ui/src/components/layout/Watermark.vue",
    "props": [
      {
        "name": "text",
        "type": "string",
        "optional": false,
        "description": "水印文本。"
      },
      {
        "name": "fontSize",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "14"
      },
      {
        "name": "color",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"#000000\""
      },
      {
        "name": "opacity",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "0.08"
      },
      {
        "name": "rotate",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "-22"
      },
      {
        "name": "gapX",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "160"
      },
      {
        "name": "gapY",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "160"
      },
      {
        "name": "position",
        "type": "\"absolute\" | \"fixed\"",
        "optional": true,
        "description": "",
        "default": "\"absolute\""
      },
      {
        "name": "zIndex",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "10"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "Center",
    "source": "packages/ui/src/components/layout/Center.vue",
    "props": [
      {
        "name": "axis",
        "type": "\"both\" | \"horizontal\" | \"vertical\"",
        "optional": true,
        "description": "居中轴向：both 水平+垂直，horizontal 仅水平，vertical 仅垂直。",
        "default": "\"both\""
      },
      {
        "name": "inline",
        "type": "boolean",
        "optional": true,
        "description": "渲染为 `inline-flex`。",
        "default": "false"
      },
      {
        "name": "minHeight",
        "type": "string",
        "optional": true,
        "description": "最小高度（CSS 值），例如 `16rem` 或 `100vh`。",
        "default": "undefined"
      },
      {
        "name": "as",
        "type": "string",
        "optional": true,
        "description": "渲染标签。",
        "default": "\"div\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "AspectRatio",
    "source": "packages/ui/src/components/layout/AspectRatio.vue",
    "props": [
      {
        "name": "ratio",
        "type": "number",
        "optional": true,
        "description": "宽高比，例如 `16 / 9`、`1`、`4 / 3`。",
        "default": "16 / 9"
      },
      {
        "name": "as",
        "type": "string",
        "optional": true,
        "description": "渲染标签。",
        "default": "\"div\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "Alert",
    "source": "packages/ui/src/components/feedback/Alert.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "tone",
        "type": "DialogTone",
        "optional": true,
        "description": "",
        "default": "\"info\""
      },
      {
        "name": "variant",
        "type": "\"solid\" | \"outline\" | \"soft\" | \"subtle\"",
        "optional": true,
        "description": "",
        "default": "\"soft\""
      },
      {
        "name": "icon",
        "type": "string",
        "optional": true,
        "description": "覆盖默认图标。",
        "default": "undefined"
      },
      {
        "name": "showIcon",
        "type": "boolean",
        "optional": true,
        "description": "是否显示图标（默认显示）。",
        "default": "true"
      },
      {
        "name": "closable",
        "type": "boolean",
        "optional": true,
        "description": "显示关闭按钮。",
        "default": "false"
      },
      {
        "name": "orientation",
        "type": "\"vertical\" | \"horizontal\"",
        "optional": true,
        "description": "",
        "default": "\"vertical\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写 `UAlert`。",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "close",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "Dialog",
    "source": "packages/ui/src/components/feedback/Dialog.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": ""
      },
      {
        "name": "subtitle",
        "type": "string",
        "optional": true,
        "description": "标题下方的副标题，留在 header；正文说明请用 `description`。",
        "default": "\"\""
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "icon",
        "type": "string",
        "optional": true,
        "description": "标题左侧图标（可选）。",
        "default": "undefined"
      },
      {
        "name": "tone",
        "type": "DialogTone",
        "optional": true,
        "description": "语义色：影响图标底色与主按钮。",
        "default": "\"primary\""
      },
      {
        "name": "danger",
        "type": "boolean",
        "optional": true,
        "description": "danger 等价于 tone=\"error\"。",
        "default": "false"
      },
      {
        "name": "size",
        "type": "DialogSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "confirmLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "cancelLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "showConfirm",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "showCancel",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "showFooter",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "closeOnConfirm",
        "type": "boolean",
        "optional": true,
        "description": "点击确定后自动关闭；异步提交场景设为 false。",
        "default": "true"
      },
      {
        "name": "lockWhileLoading",
        "type": "boolean",
        "optional": true,
        "description": "加载中是否禁止关闭（点遮罩 / Esc / 取消）。",
        "default": "true"
      },
      {
        "name": "beforeClose",
        "type": "() => boolean | Promise<boolean>",
        "optional": true,
        "description": "关闭前守卫：返回 false 或抛错则取消关闭。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写 `UModal`。",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": "合并到弹层 `content` 槽位，后写优先。"
      }
    ],
    "emits": [
      {
        "name": "confirm",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "cancel",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default",
        "type": "() => unknown",
        "optional": true,
        "description": "正文内容。"
      },
      {
        "name": "subtitle",
        "type": "() => unknown",
        "optional": true,
        "description": "标题下方副标题，替代 `subtitle` 文案。"
      },
      {
        "name": "header-actions",
        "type": "() => unknown",
        "optional": true,
        "description": "标题栏右侧操作区。"
      },
      {
        "name": "footer",
        "type": "() => unknown",
        "optional": true,
        "description": "完全自定义页脚，替代默认按钮。"
      },
      {
        "name": "actions",
        "type": "() => unknown",
        "optional": true,
        "description": "默认页脚中、按钮左侧的附加操作。"
      },
      {
        "name": "confirm",
        "type": "() => unknown",
        "optional": true,
        "description": "确定按钮文案。"
      }
    ]
  },
  {
    "name": "Drawer",
    "source": "packages/ui/src/components/feedback/Drawer.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": ""
      },
      {
        "name": "subtitle",
        "type": "string",
        "optional": true,
        "description": "标题下方副标题，留在 header；正文说明请用 `description`。",
        "default": "\"\""
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "icon",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "tone",
        "type": "DialogTone",
        "optional": true,
        "description": "",
        "default": "\"primary\""
      },
      {
        "name": "danger",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "side",
        "type": "\"left\" | \"right\" | \"top\" | \"bottom\"",
        "optional": true,
        "description": "滑出方向。",
        "default": "\"right\""
      },
      {
        "name": "size",
        "type": "DialogSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "confirmLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "cancelLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "showConfirm",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "showCancel",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "showFooter",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "closeOnConfirm",
        "type": "boolean",
        "optional": true,
        "description": "点击确定后自动关闭；异步提交场景设为 false。",
        "default": "true"
      },
      {
        "name": "lockWhileLoading",
        "type": "boolean",
        "optional": true,
        "description": "加载中是否禁止关闭（点遮罩 / Esc / 取消）。",
        "default": "true"
      },
      {
        "name": "beforeClose",
        "type": "() => boolean | Promise<boolean>",
        "optional": true,
        "description": "关闭前守卫：返回 false 或抛错则取消关闭。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写 `UDrawer`。",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": "合并到抽屉 `content` 槽位，后写优先。"
      }
    ],
    "emits": [
      {
        "name": "confirm",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "cancel",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "ErrorBoundary",
    "source": "packages/ui/src/components/feedback/ErrorBoundary.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "showDetails",
        "type": "boolean",
        "optional": true,
        "description": "显示错误堆栈，便于开发排查。",
        "default": "false"
      },
      {
        "name": "showReload",
        "type": "boolean",
        "optional": true,
        "description": "显示「刷新页面」按钮。",
        "default": "true"
      },
      {
        "name": "resetKey",
        "type": "unknown",
        "optional": true,
        "description": "变化时自动重置错误状态（如路由参数）。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "error",
        "type": "[error: unknown, info: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "reset",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "LoadingOverlay",
    "source": "packages/ui/src/components/feedback/LoadingOverlay.vue",
    "props": [
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "label",
        "type": "string",
        "optional": true,
        "description": "遮罩中央文案；为空时只显示转圈。",
        "default": "\"\""
      },
      {
        "name": "blur",
        "type": "boolean",
        "optional": true,
        "description": "是否磨砂背景。",
        "default": "false"
      },
      {
        "name": "fullscreen",
        "type": "boolean",
        "optional": true,
        "description": "覆盖整个视口（fixed）而非父容器。",
        "default": "false"
      },
      {
        "name": "transparent",
        "type": "boolean",
        "optional": true,
        "description": "透出底层内容（无底色），只保留指示器。",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写。",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "Popconfirm",
    "source": "packages/ui/src/components/feedback/Popconfirm.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "confirmLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "cancelLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "tone",
        "type": "DialogTone",
        "optional": true,
        "description": "",
        "default": "\"primary\""
      },
      {
        "name": "danger",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "placement",
        "type": "\"top\" | \"right\" | \"bottom\" | \"left\"",
        "optional": true,
        "description": "气泡相对触发元素的位置。",
        "default": "\"top\""
      },
      {
        "name": "closeOnConfirm",
        "type": "boolean",
        "optional": true,
        "description": "点击确定后自动关闭；异步确认设为 false。",
        "default": "true"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写 `UPopover`。",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": "合并到触发元素（`UPopover` 的 `class` 语义落在 trigger）。"
      }
    ],
    "emits": [
      {
        "name": "confirm",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "cancel",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "Result",
    "source": "packages/ui/src/components/feedback/Result.vue",
    "props": [
      {
        "name": "status",
        "type": "ResultStatus",
        "optional": true,
        "description": "",
        "default": "\"info\""
      },
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "icon",
        "type": "string",
        "optional": true,
        "description": "覆盖默认图标。",
        "default": "undefined"
      },
      {
        "name": "bordered",
        "type": "boolean",
        "optional": true,
        "description": "是否带边框底色（默认不带，适合整页居中）。",
        "default": "false"
      },
      {
        "name": "level",
        "type": "\"h1\" | \"h2\" | \"h3\"",
        "optional": true,
        "description": "标题的语义层级，块级结果默认 h3；整页 404 可提升为 h1。",
        "default": "\"h3\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写。",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "MessageProvider",
    "source": "packages/ui/src/components/feedback/MessageProvider.vue",
    "props": [],
    "emits": [],
    "slots": []
  },
  {
    "name": "Notification",
    "source": "packages/ui/src/components/feedback/Notification.vue",
    "props": [
      {
        "name": "position",
        "type": "NotificationPosition",
        "optional": true,
        "description": "通知堆叠方位，默认右上角。",
        "default": "\"top-right\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "ContextMenu",
    "source": "packages/ui/src/components/feedback/ContextMenu.vue",
    "props": [
      {
        "name": "items",
        "type": "ContextMenuItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "select",
        "type": "[item: ContextMenuItem]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "Tour",
    "source": "packages/ui/src/components/feedback/Tour.vue",
    "props": [
      {
        "name": "steps",
        "type": "TourStep[]",
        "optional": false,
        "description": "引导步骤列表。"
      },
      {
        "name": "placement",
        "type": "TourPlacement",
        "optional": true,
        "description": "步骤未指定方位时的默认方位。",
        "default": "\"bottom\""
      },
      {
        "name": "mask",
        "type": "boolean",
        "optional": true,
        "description": "是否显示遮罩。",
        "default": "true"
      },
      {
        "name": "closeOnEsc",
        "type": "boolean",
        "optional": true,
        "description": "Esc 关闭。",
        "default": "true"
      },
      {
        "name": "closeOnOverlay",
        "type": "boolean",
        "optional": true,
        "description": "点击遮罩关闭。",
        "default": "true"
      },
      {
        "name": "scrollIntoView",
        "type": "boolean",
        "optional": true,
        "description": "打开 / 切换步骤时将目标滚动到可视区。",
        "default": "true"
      },
      {
        "name": "showSkip",
        "type": "boolean",
        "optional": true,
        "description": "显示「跳过」按钮。",
        "default": "true"
      },
      {
        "name": "nextLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "prevLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "finishLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "skipLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写类名：root / overlay / mask / highlight / card / header / title / description / footer。",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "change",
        "type": "[index: number, step: TourStep]",
        "optional": false,
        "description": ""
      },
      {
        "name": "finish",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "skip",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "close",
        "type": "[reason: TourCloseReason]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "title",
        "type": "(props: { step: TourStep; index: number; total: number }) => unknown",
        "optional": true,
        "description": ""
      },
      {
        "name": "description",
        "type": "(props: { step: TourStep; index: number; total: number }) => unknown",
        "optional": true,
        "description": ""
      },
      {
        "name": "footer",
        "type": "(props: { step: TourStep; index: number; total: number; next: () => void; prev: () => void; finish: () => void; skip: () => void; }) => unknown",
        "optional": true,
        "description": ""
      }
    ]
  },
  {
    "name": "Form",
    "source": "packages/ui/src/components/form/Form.vue",
    "props": [],
    "emits": [
      {
        "name": "submit",
        "type": "[event: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "error",
        "type": "[event: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "cancel",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default",
        "type": "() => unknown",
        "optional": true,
        "description": "表单字段。"
      },
      {
        "name": "footer",
        "type": "() => unknown",
        "optional": true,
        "description": "完全自定义页脚，替代默认按钮。"
      },
      {
        "name": "actions",
        "type": "() => unknown",
        "optional": true,
        "description": "默认页脚中、按钮左侧的附加操作。"
      },
      {
        "name": "submit",
        "type": "() => unknown",
        "optional": true,
        "description": "提交按钮文案。"
      }
    ]
  },
  {
    "name": "FormDialog",
    "source": "packages/ui/src/components/form/FormDialog.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "optional": false,
        "description": ""
      },
      {
        "name": "subtitle",
        "type": "string",
        "optional": true,
        "description": "标题下方副标题（留在 header）。",
        "default": "\"\""
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "state",
        "type": "Record<string, unknown>",
        "optional": false,
        "description": ""
      },
      {
        "name": "schema",
        "type": "unknown",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "validate",
        "type": "(state: Record<string, unknown>) => unknown",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "validateOn",
        "type": "(\"blur\" | \"change\" | \"input\")[]",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "columns",
        "type": "1 | 2 | 3 | 4",
        "optional": true,
        "description": "",
        "default": "1"
      },
      {
        "name": "size",
        "type": "DialogSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "tone",
        "type": "DialogTone",
        "optional": true,
        "description": "",
        "default": "\"primary\""
      },
      {
        "name": "submitLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "cancelLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "外部可控的提交态（与内部 onSubmit 叠加）。",
        "default": "false"
      },
      {
        "name": "onSubmit",
        "type": "(event: unknown) => void | Promise<void>",
        "optional": true,
        "description": "提供后由 FormDialog 管理提交生命周期。",
        "default": "undefined"
      },
      {
        "name": "closeOnSuccess",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "透传给弹窗壳 `Dialog` 的 `ui`。",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": "透传给弹窗壳 `Dialog` 的 `class`（并入弹层 content）。"
      },
      {
        "name": "formUi",
        "type": "UIProp",
        "optional": true,
        "description": "透传给内部 `Form` 的 `ui`。",
        "default": "undefined"
      }
    ],
    "emits": [
      {
        "name": "submit",
        "type": "[event: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "success",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "error",
        "type": "[error: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "cancel",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default",
        "type": "() => unknown",
        "optional": true,
        "description": "表单内容。"
      },
      {
        "name": "actions",
        "type": "() => unknown",
        "optional": true,
        "description": "标题栏右侧操作区。"
      },
      {
        "name": "footer",
        "type": "() => unknown",
        "optional": true,
        "description": "完全自定义页脚。"
      }
    ]
  },
  {
    "name": "FormDrawer",
    "source": "packages/ui/src/components/form/FormDrawer.vue",
    "props": [
      {
        "name": "side",
        "type": "\"left\" | \"right\" | \"top\" | \"bottom\"",
        "optional": true,
        "description": "滑出方向，默认右侧。",
        "default": "\"right\""
      },
      {
        "name": "beforeClose",
        "type": "() => boolean | Promise<boolean>",
        "optional": true,
        "description": "关闭前守卫：返回 false 或抛错则取消关闭。",
        "default": "undefined"
      },
      {
        "name": "showFooter",
        "type": "boolean",
        "optional": true,
        "description": "是否显示默认页脚，默认 true。",
        "default": "true"
      }
    ],
    "emits": [
      {
        "name": "submit",
        "type": "[event: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "success",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "error",
        "type": "[error: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "cancel",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default",
        "type": "() => unknown",
        "optional": true,
        "description": "表单内容。"
      },
      {
        "name": "actions",
        "type": "() => unknown",
        "optional": true,
        "description": "标题栏右侧操作区。"
      },
      {
        "name": "footer",
        "type": "() => unknown",
        "optional": true,
        "description": "完全自定义页脚。"
      }
    ]
  },
  {
    "name": "FormItem",
    "source": "packages/ui/src/components/form/FormItem.vue",
    "props": [
      {
        "name": "name",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "label",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "help",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "hint",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "error",
        "type": "boolean | string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "required",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "orientation",
        "type": "\"vertical\" | \"horizontal\"",
        "optional": true,
        "description": "",
        "default": "\"vertical\""
      },
      {
        "name": "span",
        "type": "1 | 2 | 3 | \"full\"",
        "optional": true,
        "description": "在 `Form` 的栅格里跨列。",
        "default": "1"
      },
      {
        "name": "errorPattern",
        "type": "RegExp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "eagerValidation",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "validateOnInputDelay",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写 `UFormField`。",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "SearchForm",
    "source": "packages/ui/src/components/form/SearchForm.vue",
    "props": [
      {
        "name": "layout",
        "type": "\"inline\" | \"grid\"",
        "optional": true,
        "description": "排列方式：`inline` 行内筛选条（默认，与列表页搜索栏一致）；`grid` 标签化字段栅格。",
        "default": "\"inline\""
      },
      {
        "name": "columns",
        "type": "2 | 3 | 4",
        "optional": true,
        "description": "栅格模式下的列数；行内模式忽略。",
        "default": "3"
      },
      {
        "name": "bordered",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "live",
        "type": "boolean",
        "optional": true,
        "description": "即时筛选：输入即生效，隐藏提交按钮，只保留重置。",
        "default": "false"
      },
      {
        "name": "showSubmit",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "showReset",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "submitLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "resetLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "expandLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "collapseLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "defaultExpanded",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写：root / grid / actions。",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "submit",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "reset",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default",
        "type": "() => unknown",
        "optional": true,
        "description": "始终显示的查询字段。"
      },
      {
        "name": "advanced",
        "type": "() => unknown",
        "optional": true,
        "description": "展开后显示的进阶字段。"
      },
      {
        "name": "actions",
        "type": "() => unknown",
        "optional": true,
        "description": "操作区左侧的附加控件。"
      }
    ]
  },
  {
    "name": "AmountInput",
    "source": "packages/ui/src/components/form/AmountInput.vue",
    "props": [
      {
        "name": "precision",
        "type": "number",
        "optional": true,
        "description": "小数位，默认 2。",
        "default": "2"
      },
      {
        "name": "min",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "max",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "allowNegative",
        "type": "boolean",
        "optional": true,
        "description": "是否允许负数；为 false 时下限自动收敛到 0。",
        "default": "true"
      },
      {
        "name": "currency",
        "type": "string",
        "optional": true,
        "description": "币种符号；传空字符串可隐藏。",
        "default": "\"¥\""
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "readonly",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "name",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "id",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "DateInput",
    "source": "packages/ui/src/components/form/DateInput.vue",
    "props": [
      {
        "name": "granularity",
        "type": "DateGranularity",
        "optional": true,
        "description": "日期粒度：日 / 月 / 季 / 年，默认日。",
        "default": "\"day\""
      },
      {
        "name": "min",
        "type": "string | Date",
        "optional": true,
        "description": "可选最早日期，接受对应粒度的字符串或 `Date`。",
        "default": "undefined"
      },
      {
        "name": "max",
        "type": "string | Date",
        "optional": true,
        "description": "可选最晚日期，接受对应粒度的字符串或 `Date`。",
        "default": "undefined"
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "面板触发区占位文案。",
        "default": "undefined"
      },
      {
        "name": "ariaLabel",
        "type": "string",
        "optional": true,
        "description": "可访问名称；传入时覆盖面板默认文案。",
        "default": "undefined"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "readonly",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "clearable",
        "type": "boolean",
        "optional": true,
        "description": "有值时展示清空按钮，默认 true。",
        "default": "true"
      },
      {
        "name": "name",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "id",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "DateRangeInput",
    "source": "packages/ui/src/components/form/DateRangeInput.vue",
    "props": [
      {
        "name": "granularity",
        "type": "DateGranularity",
        "optional": true,
        "description": "日期粒度：日 / 月 / 季 / 年；两端共用。",
        "default": "\"day\""
      },
      {
        "name": "min",
        "type": "string | Date",
        "optional": true,
        "description": "可选最早日期（左端与右端共用）。",
        "default": "undefined"
      },
      {
        "name": "max",
        "type": "string | Date",
        "optional": true,
        "description": "可选最晚日期（左端与右端共用）。",
        "default": "undefined"
      },
      {
        "name": "separator",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"~\""
      },
      {
        "name": "presets",
        "type": "DateRangePreset[]",
        "optional": true,
        "description": "快捷区间按钮。",
        "default": "undefined"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "readonly",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "clearable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "DateTimeRangeInput",
    "source": "packages/ui/src/components/form/DateTimeRangeInput.vue",
    "props": [
      {
        "name": "min",
        "type": "string | Date",
        "optional": true,
        "description": "可选最早时刻（两端共用）。",
        "default": "undefined"
      },
      {
        "name": "max",
        "type": "string | Date",
        "optional": true,
        "description": "可选最晚时刻（两端共用）。",
        "default": "undefined"
      },
      {
        "name": "separator",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"~\""
      },
      {
        "name": "format",
        "type": "\"iso\" | \"space\"",
        "optional": true,
        "description": "时间格式：`iso` → `YYYY-MM-DDTHH:mm`，`space` → `YYYY-MM-DD HH:mm`。",
        "default": "\"iso\""
      },
      {
        "name": "presets",
        "type": "DateRangePreset[]",
        "optional": true,
        "description": "快捷区间按钮。",
        "default": "undefined"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "readonly",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "clearable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "MonthPicker",
    "source": "packages/ui/src/components/form/MonthPicker.vue",
    "props": [
      {
        "name": "min",
        "type": "string | Date",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "max",
        "type": "string | Date",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "readonly",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "clearable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "name",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "id",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "YearPicker",
    "source": "packages/ui/src/components/form/YearPicker.vue",
    "props": [
      {
        "name": "min",
        "type": "string | Date",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "max",
        "type": "string | Date",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "readonly",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "clearable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "name",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "id",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "AutoComplete",
    "source": "packages/ui/src/components/form/AutoComplete.vue",
    "props": [
      {
        "name": "items",
        "type": "AutoCompleteItem[]",
        "optional": true,
        "description": "本地建议列表。",
        "default": "() => []"
      },
      {
        "name": "loader",
        "type": "AutoCompleteLoader",
        "optional": true,
        "description": "远程加载器：入参为搜索词，返回建议数组。",
        "default": "undefined"
      },
      {
        "name": "debounce",
        "type": "number",
        "optional": true,
        "description": "防抖毫秒数，默认 300。",
        "default": "300"
      },
      {
        "name": "minChars",
        "type": "number",
        "optional": true,
        "description": "触发远程搜索的最少字符数，默认 0。",
        "default": "0"
      },
      {
        "name": "immediate",
        "type": "boolean",
        "optional": true,
        "description": "挂载时是否立即加载一次空查询，默认 false。",
        "default": "false"
      },
      {
        "name": "labelKey",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"label\""
      },
      {
        "name": "valueKey",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"value\""
      },
      {
        "name": "by",
        "type": "string | ((a: unknown, b: unknown) => boolean)",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "clearable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "search",
        "type": "[query: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "load",
        "type": "[items: AutoCompleteItem[]]",
        "optional": false,
        "description": ""
      },
      {
        "name": "select",
        "type": "[value: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "error",
        "type": "[error: unknown]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "CountdownButton",
    "source": "packages/ui/src/components/form/CountdownButton.vue",
    "props": [
      {
        "name": "seconds",
        "type": "number",
        "optional": true,
        "description": "倒计时秒数，默认 60。",
        "default": "60"
      },
      {
        "name": "beforeSend",
        "type": "() => boolean | Promise<boolean>",
        "optional": true,
        "description": "发送前钩子：返回 false 或抛错则取消发送与倒计时。",
        "default": "undefined"
      },
      {
        "name": "label",
        "type": "string",
        "optional": true,
        "description": "空闲时按钮文案，默认读 `uiConfig.countdown.send`。",
        "default": "undefined"
      },
      {
        "name": "resendLabel",
        "type": "string",
        "optional": true,
        "description": "倒计时文案模板，`{seconds}` 为剩余秒数，默认读 `uiConfig.countdown.resend`。",
        "default": "undefined"
      },
      {
        "name": "icon",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "\"primary\""
      },
      {
        "name": "variant",
        "type": "Exclude<InputVariant, \"none\">",
        "optional": true,
        "description": "",
        "default": "\"soft\""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "block",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "send",
        "type": "[]",
        "optional": false,
        "description": "通过 beforeSend 校验并开始倒计时。"
      },
      {
        "name": "finish",
        "type": "[]",
        "optional": false,
        "description": "倒计时结束。"
      },
      {
        "name": "error",
        "type": "[error: unknown]",
        "optional": false,
        "description": "beforeSend 抛错。"
      }
    ],
    "slots": []
  },
  {
    "name": "VirtualSelect",
    "source": "packages/ui/src/components/form/VirtualSelect.vue",
    "props": [
      {
        "name": "items",
        "type": "unknown[]",
        "optional": true,
        "description": "静态选项。",
        "default": "() => []"
      },
      {
        "name": "loader",
        "type": "VirtualSelectLoader",
        "optional": true,
        "description": "远程加载器：入参为搜索词，返回选项数组。",
        "default": "undefined"
      },
      {
        "name": "labelKey",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"label\""
      },
      {
        "name": "valueKey",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"value\""
      },
      {
        "name": "by",
        "type": "string | ((a: unknown, b: unknown) => boolean)",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "multiple",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "debounce",
        "type": "number",
        "optional": true,
        "description": "防抖毫秒数，默认 300。",
        "default": "300"
      },
      {
        "name": "minChars",
        "type": "number",
        "optional": true,
        "description": "触发远程搜索的最少字符数，默认 0。",
        "default": "0"
      },
      {
        "name": "immediate",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "virtualize",
        "type": "boolean | Record<string, unknown>",
        "optional": true,
        "description": "虚拟滚动配置，默认开启。",
        "default": "true"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "search",
        "type": "[query: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "load",
        "type": "[items: unknown[]]",
        "optional": false,
        "description": ""
      },
      {
        "name": "error",
        "type": "[error: unknown]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "TimeInput",
    "source": "packages/ui/src/components/form/TimeInput.vue",
    "props": [
      {
        "name": "min",
        "type": "string",
        "optional": true,
        "description": "可选最早时间，`HH:mm`。",
        "default": "undefined"
      },
      {
        "name": "max",
        "type": "string",
        "optional": true,
        "description": "可选最晚时间，`HH:mm`。",
        "default": "undefined"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "readonly",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "clearable",
        "type": "boolean",
        "optional": true,
        "description": "有值时展示清空按钮，默认 true。",
        "default": "true"
      },
      {
        "name": "name",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "id",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "DateTimeInput",
    "source": "packages/ui/src/components/form/DateTimeInput.vue",
    "props": [
      {
        "name": "min",
        "type": "string | Date",
        "optional": true,
        "description": "可选最早时刻，接受 `YYYY-MM-DDTHH:mm` / `YYYY-MM-DD` / `Date`。",
        "default": "undefined"
      },
      {
        "name": "max",
        "type": "string | Date",
        "optional": true,
        "description": "可选最晚时刻，接受 `YYYY-MM-DDTHH:mm` / `YYYY-MM-DD` / `Date`。",
        "default": "undefined"
      },
      {
        "name": "format",
        "type": "\"iso\" | \"space\"",
        "optional": true,
        "description": "输出格式：`iso` → `YYYY-MM-DDTHH:mm`，`space` → `YYYY-MM-DD HH:mm`。",
        "default": "\"iso\""
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "readonly",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "clearable",
        "type": "boolean",
        "optional": true,
        "description": "有值时展示清空按钮，默认 true。",
        "default": "true"
      },
      {
        "name": "name",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "id",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "TreeSelect",
    "source": "packages/ui/src/components/form/TreeSelect.vue",
    "props": [
      {
        "name": "items",
        "type": "TreeNode[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "labelKey",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"label\""
      },
      {
        "name": "getKey",
        "type": "(item: TreeNode) => string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "multiple",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "checkable",
        "type": "boolean",
        "optional": true,
        "description": "勾选框展示，并自动启用多选。",
        "default": "false"
      },
      {
        "name": "searchable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "clearable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "\"primary\""
      },
      {
        "name": "emptyText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "change",
        "type": "[value: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "clear",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "Transfer",
    "source": "packages/ui/src/components/form/Transfer.vue",
    "props": [
      {
        "name": "items",
        "type": "TransferItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "titles",
        "type": "[string, string]",
        "optional": true,
        "description": "左右两栏标题，缺省读取 uiConfig。",
        "default": "undefined"
      },
      {
        "name": "searchable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "height",
        "type": "string",
        "optional": true,
        "description": "列表区域高度（CSS 值），默认 `16rem`。",
        "default": "\"16rem\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "change",
        "type": "[value: TransferKey[]]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "TreeTransfer",
    "source": "packages/ui/src/components/form/TreeTransfer.vue",
    "props": [
      {
        "name": "items",
        "type": "TreeNode[]",
        "optional": false,
        "description": "树形数据源。"
      },
      {
        "name": "labelKey",
        "type": "string",
        "optional": true,
        "description": "节点标签字段，默认 `label`。",
        "default": "\"label\""
      },
      {
        "name": "getKey",
        "type": "(node: TreeNode) => TransferKey",
        "optional": true,
        "description": "自定义节点 key 读取；缺省依次回退 `value` / `key` / `id` / 标签。",
        "default": "undefined"
      },
      {
        "name": "titles",
        "type": "[string, string]",
        "optional": true,
        "description": "左右两栏标题，缺省读取 uiConfig。",
        "default": "undefined"
      },
      {
        "name": "searchable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "height",
        "type": "string",
        "optional": true,
        "description": "列表区域高度（CSS 值），默认 `16rem`。",
        "default": "\"16rem\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "change",
        "type": "[value: TransferKey[]]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "PinInput",
    "source": "packages/ui/src/components/form/PinInput.vue",
    "props": [
      {
        "name": "length",
        "type": "number",
        "optional": true,
        "description": "输入位数，默认 6。",
        "default": "6"
      },
      {
        "name": "type",
        "type": "\"text\" | \"number\"",
        "optional": true,
        "description": "",
        "default": "\"text\""
      },
      {
        "name": "mask",
        "type": "boolean",
        "optional": true,
        "description": "以圆点遮蔽输入内容（密码 / 敏感验证码）。",
        "default": "false"
      },
      {
        "name": "otp",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "autofocus",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "highlight",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "separator",
        "type": "number | number[]",
        "optional": true,
        "description": "每 N 位插入分隔符，或指定位置数组。",
        "default": "undefined"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "name",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "id",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "complete",
        "type": "[value: string]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "Cascader",
    "source": "packages/ui/src/components/form/Cascader.vue",
    "props": [
      {
        "name": "options",
        "type": "CascaderOption[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "separator",
        "type": "string",
        "optional": true,
        "description": "已选路径的展示分隔符，默认 `\" / \"`。",
        "default": "\" / \""
      },
      {
        "name": "clearable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "changeOnSelect",
        "type": "boolean",
        "optional": true,
        "description": "任意一级都可选中并提交，默认 false（必须选到末级）。",
        "default": "false"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "\"primary\""
      },
      {
        "name": "emptyText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "change",
        "type": "[value: CascaderValue[]]",
        "optional": false,
        "description": ""
      },
      {
        "name": "clear",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "ColorInput",
    "source": "packages/ui/src/components/form/ColorInput.vue",
    "props": [
      {
        "name": "presets",
        "type": "string[]",
        "optional": true,
        "description": "预设色板，传空数组隐藏；默认提供一组常用语义色。",
        "default": "() => [ \"#2563eb\", \"#7c3aed\", \"#db2777\", \"#dc2626\", \"#ea580c\", \"#ca8a04\", \"#16a34a\", \"#0d9488\", \"#0284c7\", \"#475569\", ]"
      },
      {
        "name": "format",
        "type": "ColorFormat",
        "optional": true,
        "description": "取色器输出格式，默认 hex。",
        "default": "\"hex\""
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "clearable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "name",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "id",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "change",
        "type": "[value: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "clear",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "PasswordInput",
    "source": "packages/ui/src/components/form/PasswordInput.vue",
    "props": [
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "readonly",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "name",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "id",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "autocomplete",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "maxlength",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "showStrength",
        "type": "boolean",
        "optional": true,
        "description": "显示密码强度条，默认 false。",
        "default": "false"
      },
      {
        "name": "hideToggle",
        "type": "boolean",
        "optional": true,
        "description": "隐藏明文切换按钮。",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "toggle",
        "type": "[visible: boolean]",
        "optional": false,
        "description": ""
      },
      {
        "name": "change",
        "type": "[value: string]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "NumberRangeInput",
    "source": "packages/ui/src/components/form/NumberRangeInput.vue",
    "props": [
      {
        "name": "separator",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"~\""
      },
      {
        "name": "minPlaceholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "maxPlaceholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "min",
        "type": "number",
        "optional": true,
        "description": "数值下限（不是区间左端）。",
        "default": "undefined"
      },
      {
        "name": "max",
        "type": "number",
        "optional": true,
        "description": "数值上限（不是区间右端）。",
        "default": "undefined"
      },
      {
        "name": "step",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "name",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "RemoteSelect",
    "source": "packages/ui/src/components/form/RemoteSelect.vue",
    "props": [
      {
        "name": "loader",
        "type": "RemoteLoader",
        "optional": true,
        "description": "异步加载器：入参为搜索词，返回选项数组。",
        "default": "undefined"
      },
      {
        "name": "items",
        "type": "unknown[]",
        "optional": true,
        "description": "静态选项；不传 `loader` 时使用。",
        "default": "() => []"
      },
      {
        "name": "multiple",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "debounce",
        "type": "number",
        "optional": true,
        "description": "防抖毫秒数，默认 300。",
        "default": "300"
      },
      {
        "name": "minChars",
        "type": "number",
        "optional": true,
        "description": "触发搜索所需的最少字符数，默认 0。",
        "default": "0"
      },
      {
        "name": "immediate",
        "type": "boolean",
        "optional": true,
        "description": "挂载时是否立即加载一次空查询，默认 true。",
        "default": "true"
      },
      {
        "name": "labelKey",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"label\""
      },
      {
        "name": "valueKey",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "by",
        "type": "string | ((a: unknown, b: unknown) => boolean)",
        "optional": true,
        "description": "选中值比较字段或函数。",
        "default": "undefined"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "外部叠加的 loading。",
        "default": "false"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "search",
        "type": "[query: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "load",
        "type": "[items: unknown[]]",
        "optional": false,
        "description": ""
      },
      {
        "name": "error",
        "type": "[error: unknown]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "FileUpload",
    "source": "packages/ui/src/components/form/FileUpload.vue",
    "props": [
      {
        "name": "accept",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "multiple",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "maxSize",
        "type": "number",
        "optional": true,
        "description": "单文件大小上限（字节）。",
        "default": "undefined"
      },
      {
        "name": "maxFiles",
        "type": "number",
        "optional": true,
        "description": "最大文件数；单选模式恒为 1。",
        "default": "undefined"
      },
      {
        "name": "dropzone",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "preview",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "fileDelete",
        "type": "boolean | Record<string, unknown>",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "label",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ariaLabel",
        "type": "string",
        "optional": true,
        "description": "拖拽区可访问名称；缺省取 label，再回退到本地化的「上传文件」。",
        "default": "undefined"
      },
      {
        "name": "icon",
        "type": "string | boolean",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "\"area\" | \"button\"",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "layout",
        "type": "\"grid\" | \"list\"",
        "optional": true,
        "description": "",
        "default": "\"grid\""
      },
      {
        "name": "position",
        "type": "\"inside\" | \"outside\"",
        "optional": true,
        "description": "",
        "default": "\"outside\""
      },
      {
        "name": "paste",
        "type": "boolean",
        "optional": true,
        "description": "允许粘贴文件（剪贴板图片/文件）上传，默认开启。",
        "default": "true"
      },
      {
        "name": "upload",
        "type": "( file: File, context: { onProgress: (percent: number) => void; signal: AbortSignal }, ) => Promise<unknown>",
        "optional": true,
        "description": "自定义上传执行器；传入后自动上传并展示进度与重试。",
        "default": "undefined"
      },
      {
        "name": "autoUpload",
        "type": "boolean",
        "optional": true,
        "description": "传入 `upload` 后是否自动开始上传，默认开启。",
        "default": "true"
      },
      {
        "name": "crop",
        "type": "FileUploadCrop",
        "optional": true,
        "description": "选择图片后先裁剪：`true` 为默认正方形，或传入裁剪选项。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "reject",
        "type": "[files: File[], reason: FileRejectReason]",
        "optional": false,
        "description": ""
      },
      {
        "name": "change",
        "type": "[value: File | File[] | null]",
        "optional": false,
        "description": ""
      },
      {
        "name": "error",
        "type": "[message: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "paste",
        "type": "[files: File[]]",
        "optional": false,
        "description": ""
      },
      {
        "name": "upload-start",
        "type": "[file: File]",
        "optional": false,
        "description": ""
      },
      {
        "name": "upload-progress",
        "type": "[file: File, percent: number]",
        "optional": false,
        "description": ""
      },
      {
        "name": "upload-success",
        "type": "[file: File, result: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "upload-error",
        "type": "[file: File, error: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "crop",
        "type": "[file: File, source: File]",
        "optional": false,
        "description": "图片裁剪确认后抛出裁剪结果与原文件。"
      },
      {
        "name": "crop-cancel",
        "type": "[file: File]",
        "optional": false,
        "description": "取消图片裁剪。"
      }
    ],
    "slots": [
      {
        "name": "default",
        "type": "FileSlot",
        "optional": true,
        "description": ""
      },
      {
        "name": "leading",
        "type": "FileSlot",
        "optional": true,
        "description": ""
      },
      {
        "name": "label",
        "type": "FileSlot",
        "optional": true,
        "description": ""
      },
      {
        "name": "description",
        "type": "FileSlot",
        "optional": true,
        "description": ""
      },
      {
        "name": "actions",
        "type": "FileSlot",
        "optional": true,
        "description": ""
      },
      {
        "name": "files",
        "type": "FileSlot",
        "optional": true,
        "description": ""
      },
      {
        "name": "files-top",
        "type": "FileSlot",
        "optional": true,
        "description": ""
      },
      {
        "name": "files-bottom",
        "type": "FileSlot",
        "optional": true,
        "description": ""
      },
      {
        "name": "file",
        "type": "FileSlot",
        "optional": true,
        "description": ""
      },
      {
        "name": "file-leading",
        "type": "FileSlot",
        "optional": true,
        "description": ""
      },
      {
        "name": "file-name",
        "type": "FileSlot",
        "optional": true,
        "description": ""
      },
      {
        "name": "file-size",
        "type": "FileSlot",
        "optional": true,
        "description": ""
      },
      {
        "name": "file-trailing",
        "type": "FileSlot",
        "optional": true,
        "description": ""
      }
    ]
  },
  {
    "name": "Cropper",
    "source": "packages/ui/src/components/form/Cropper.vue",
    "props": [
      {
        "name": "src",
        "type": "string",
        "optional": true,
        "description": "图片地址：URL、data URL 或 blob URL。",
        "default": "undefined"
      },
      {
        "name": "alt",
        "type": "string",
        "optional": true,
        "description": "图片替代文本，默认使用组件标题。",
        "default": "undefined"
      },
      {
        "name": "aspectRatio",
        "type": "number",
        "optional": true,
        "description": "裁剪框宽高比（宽 / 高），默认 1。",
        "default": "1"
      },
      {
        "name": "outputWidth",
        "type": "number",
        "optional": true,
        "description": "输出宽度（像素）；缺省按选区原始像素。",
        "default": "undefined"
      },
      {
        "name": "outputHeight",
        "type": "number",
        "optional": true,
        "description": "输出高度（像素）；缺省按宽度与比例推导。",
        "default": "undefined"
      },
      {
        "name": "quality",
        "type": "number",
        "optional": true,
        "description": "输出质量（0–1），默认 0.92。",
        "default": "0.92"
      },
      {
        "name": "type",
        "type": "string",
        "optional": true,
        "description": "输出 MIME 类型，默认 `image/png`。",
        "default": "undefined"
      },
      {
        "name": "frameWidth",
        "type": "number",
        "optional": true,
        "description": "裁剪框显示宽度（像素），高度按宽高比推导，默认 320。",
        "default": "320"
      },
      {
        "name": "minZoom",
        "type": "number",
        "optional": true,
        "description": "最小缩放倍数，默认 1。",
        "default": "1"
      },
      {
        "name": "maxZoom",
        "type": "number",
        "optional": true,
        "description": "最大缩放倍数，默认 3。",
        "default": "3"
      },
      {
        "name": "zoomStep",
        "type": "number",
        "optional": true,
        "description": "缩放滑块步进，默认 0.05。",
        "default": "0.05"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "showControls",
        "type": "boolean",
        "optional": true,
        "description": "是否显示缩放滑块与重置 / 确认按钮，默认开启。",
        "default": "true"
      },
      {
        "name": "zoomLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "resetLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "confirmLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "errorText",
        "type": "string",
        "optional": true,
        "description": "覆盖加载失败与导出失败的提示文案。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写类名：root / frame / image / placeholder / controls / zoom / zoomInput / actions / error。",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "ready",
        "type": "[info: { naturalWidth: number; naturalHeight: number }]",
        "optional": false,
        "description": "图片加载完成。"
      },
      {
        "name": "change",
        "type": "[layout: CropLayout]",
        "optional": false,
        "description": "缩放或平移导致裁剪布局变化。"
      },
      {
        "name": "confirm",
        "type": "[result: CropImageOutput, layout: CropLayout]",
        "optional": false,
        "description": "确认裁剪后抛出导出结果与最终布局。"
      },
      {
        "name": "error",
        "type": "[message: string]",
        "optional": false,
        "description": "图片加载或导出失败。"
      },
      {
        "name": "reset",
        "type": "[]",
        "optional": false,
        "description": "重置缩放与位置。"
      }
    ],
    "slots": [
      {
        "name": "actions",
        "type": "(props: { confirm: () => Promise<CropImageOutput | null>; reset: () => void; busy: boolean; disabled: boolean; loaded: boolean; }) => unknown",
        "optional": true,
        "description": ""
      }
    ]
  },
  {
    "name": "SchemaForm",
    "source": "packages/ui/src/components/form/SchemaForm.vue",
    "props": [
      {
        "name": "state",
        "type": "Record<string, unknown>",
        "optional": false,
        "description": "表单数据对象（响应式），字段值按 `name` 原地读写。"
      },
      {
        "name": "fields",
        "type": "FormFieldSchema[]",
        "optional": false,
        "description": "字段配置。"
      },
      {
        "name": "schema",
        "type": "unknown",
        "optional": true,
        "description": "Standard Schema（zod / valibot 等）。",
        "default": "undefined"
      },
      {
        "name": "validate",
        "type": "(state: Record<string, unknown>) => unknown",
        "optional": true,
        "description": "表单级自定义校验，与字段级 `validate` 叠加。",
        "default": "undefined"
      },
      {
        "name": "validateOn",
        "type": "(\"blur\" | \"change\" | \"input\")[]",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "columns",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "1"
      },
      {
        "name": "showFooter",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "submitLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "cancelLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "showCancel",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "align",
        "type": "\"start\" | \"end\" | \"between\"",
        "optional": true,
        "description": "",
        "default": "\"end\""
      },
      {
        "name": "submitIcon",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "loadingAuto",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "submit",
        "type": "[event: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "error",
        "type": "[event: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "cancel",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "change",
        "type": "[name: string, value: unknown, state: Record<string, unknown>]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "PhoneInput",
    "source": "packages/ui/src/components/form/PhoneInput.vue",
    "props": [
      {
        "name": "countryCode",
        "type": "string",
        "optional": true,
        "description": "国家/地区码，展示为 `+{countryCode}`，默认 `86`。",
        "default": "\"86\""
      },
      {
        "name": "showCountryCode",
        "type": "boolean",
        "optional": true,
        "description": "是否展示国家码前缀，默认 true。",
        "default": "true"
      },
      {
        "name": "maxlength",
        "type": "number",
        "optional": true,
        "description": "最多保留的位数，默认 11。",
        "default": "11"
      },
      {
        "name": "format",
        "type": "boolean",
        "optional": true,
        "description": "失焦后是否按 3-4-4 分组展示，默认 true。",
        "default": "true"
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "readonly",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "name",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "id",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "DictSelect",
    "source": "packages/ui/src/components/form/DictSelect.vue",
    "props": [
      {
        "name": "dict",
        "type": "DictSource",
        "optional": false,
        "description": "字典来源：选项数组或已注册的字典名。"
      },
      {
        "name": "multiple",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "showDot",
        "type": "boolean",
        "optional": true,
        "description": "是否为带语义色的选项渲染圆点，默认 true。",
        "default": "true"
      },
      {
        "name": "max",
        "type": "number",
        "optional": true,
        "description": "最大可选数量（`multiple` 时生效）。",
        "default": "undefined"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "variant",
        "type": "InputVariant",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "Tree",
    "source": "packages/ui/src/components/data/Tree.vue",
    "props": [
      {
        "name": "items",
        "type": "TreeNode[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "multiple",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "nested",
        "type": "boolean",
        "optional": true,
        "description": "是否按 `children` 递归渲染，默认开启。",
        "default": "true"
      },
      {
        "name": "labelKey",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"label\""
      },
      {
        "name": "getKey",
        "type": "(item: TreeNode) => string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "\"primary\""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "selectionBehavior",
        "type": "\"toggle\" | \"replace\"",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "propagateSelect",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "bubbleSelect",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "loop",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "virtualize",
        "type": "boolean | Record<string, unknown>",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "searchable",
        "type": "boolean",
        "optional": true,
        "description": "显示搜索框，按 `labelKey` 过滤节点并自动展开命中分支。",
        "default": "false"
      },
      {
        "name": "searchPlaceholder",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "checkable",
        "type": "boolean",
        "optional": true,
        "description": "勾选框展示，并自动启用多选。",
        "default": "false"
      },
      {
        "name": "loadData",
        "type": "(item: TreeNode) => Promise<TreeNode[]>",
        "optional": true,
        "description": "异步加载子节点；节点需标记 `lazy: true` 或 `leaf: false`。",
        "default": "undefined"
      },
      {
        "name": "draggable",
        "type": "boolean",
        "optional": true,
        "description": "开启节点拖拽排序：拖拽节点可放到目标前、内、后，拖放后抛 `drop` 与 `reorder`。",
        "default": "false"
      },
      {
        "name": "canDrop",
        "type": "(event: { item: TreeNode; target: TreeNode; position: TreeDropPosition }) => boolean",
        "optional": true,
        "description": "落点守卫：返回 false 禁止该次放置。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "search",
        "type": "[query: string]",
        "optional": false,
        "description": ""
      },
      {
        "name": "load",
        "type": "[item: TreeNode, children: TreeNode[]]",
        "optional": false,
        "description": ""
      },
      {
        "name": "load-error",
        "type": "[item: TreeNode, error: unknown]",
        "optional": false,
        "description": ""
      },
      {
        "name": "drag-start",
        "type": "[item: TreeNode]",
        "optional": false,
        "description": ""
      },
      {
        "name": "drag-over",
        "type": "[item: TreeNode, position: TreeDropPosition]",
        "optional": false,
        "description": ""
      },
      {
        "name": "drag-end",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "drop",
        "type": "[event: TreeDropEvent]",
        "optional": false,
        "description": ""
      },
      {
        "name": "reorder",
        "type": "[items: TreeNode[]]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "Descriptions",
    "source": "packages/ui/src/components/data/Descriptions.vue",
    "props": [
      {
        "name": "items",
        "type": "DescriptionsItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "columns",
        "type": "1 | 2 | 3 | 4",
        "optional": true,
        "description": "响应式列数：移动端单列，`sm` 起按该值分栏。",
        "default": "2"
      },
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "标题 / 描述。",
        "default": "undefined"
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "bordered",
        "type": "boolean",
        "optional": true,
        "description": "描边表格样式（项之间显示分隔线）。",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": "",
        "default": "undefined"
      }
    ],
    "emits": [],
    "slots": [
      {
        "name": "props",
        "type": "{ item: DescriptionsItem; value: DescriptionsItem[\"value\"] }): unknown;",
        "optional": false,
        "description": ""
      }
    ]
  },
  {
    "name": "Timeline",
    "source": "packages/ui/src/components/data/Timeline.vue",
    "props": [
      {
        "name": "items",
        "type": "TimelineItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "\"primary\""
      },
      {
        "name": "orientation",
        "type": "\"vertical\" | \"horizontal\"",
        "optional": true,
        "description": "",
        "default": "\"vertical\""
      },
      {
        "name": "valueKey",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"value\""
      },
      {
        "name": "reverse",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "select",
        "type": "[event: Event, item: TimelineItem]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "Steps",
    "source": "packages/ui/src/components/data/Steps.vue",
    "props": [
      {
        "name": "items",
        "type": "StepItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "",
        "default": "\"primary\""
      },
      {
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "optional": true,
        "description": "",
        "default": "\"horizontal\""
      },
      {
        "name": "valueKey",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"value\""
      },
      {
        "name": "linear",
        "type": "boolean",
        "optional": true,
        "description": "是否必须按顺序推进，默认开启。",
        "default": "true"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "next",
        "type": "[item: StepItem]",
        "optional": false,
        "description": ""
      },
      {
        "name": "prev",
        "type": "[item: StepItem]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "Statistic",
    "source": "packages/ui/src/components/data/Statistic.vue",
    "props": [
      {
        "name": "label",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "value",
        "type": "number | string",
        "optional": false,
        "description": ""
      },
      {
        "name": "prefix",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "suffix",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "precision",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "0"
      },
      {
        "name": "separator",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\""
      },
      {
        "name": "hint",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "icon",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "tone",
        "type": "StatisticTone",
        "optional": true,
        "description": "",
        "default": "\"default\""
      },
      {
        "name": "trend",
        "type": "StatisticTrend",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "animated",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "duration",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "1200"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "CountTo",
    "source": "packages/ui/src/components/data/CountTo.vue",
    "props": [
      {
        "name": "value",
        "type": "number",
        "optional": false,
        "description": ""
      },
      {
        "name": "from",
        "type": "number",
        "optional": true,
        "description": "动画起点，默认 0。",
        "default": "0"
      },
      {
        "name": "duration",
        "type": "number",
        "optional": true,
        "description": "动画时长（毫秒），默认 1200。",
        "default": "1200"
      },
      {
        "name": "precision",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "0"
      },
      {
        "name": "separator",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\""
      },
      {
        "name": "prefix",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "suffix",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "animated",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "Progress",
    "source": "packages/ui/src/components/data/Progress.vue",
    "props": [
      {
        "name": "max",
        "type": "number",
        "optional": true,
        "description": "最大值，默认 100。",
        "default": "100"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "尺寸，与 Nuxt UI 的 `size` 对齐。",
        "default": "\"md\""
      },
      {
        "name": "color",
        "type": "ControlColor",
        "optional": true,
        "description": "语义色。",
        "default": "\"primary\""
      },
      {
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "optional": true,
        "description": "",
        "default": "\"horizontal\""
      },
      {
        "name": "status",
        "type": "boolean",
        "optional": true,
        "description": "强制显示数值；未传 `label` 时默认显示。",
        "default": "false"
      },
      {
        "name": "inverted",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "animation",
        "type": "\"carousel\" | \"carousel-inverse\" | \"swing\" | \"elastic\"",
        "optional": true,
        "description": "",
        "default": "\"carousel\""
      },
      {
        "name": "label",
        "type": "string",
        "optional": true,
        "description": "状态区文案（通常放在进度条末端）。",
        "default": "undefined"
      },
      {
        "name": "showValue",
        "type": "boolean",
        "optional": true,
        "description": "是否显示百分比，默认 `true`。",
        "default": "true"
      },
      {
        "name": "format",
        "type": "(percent: number) => string",
        "optional": true,
        "description": "自定义百分比文案。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": []
  },
  {
    "name": "JsonViewer",
    "source": "packages/ui/src/components/data/JsonViewer.vue",
    "props": [
      {
        "name": "value",
        "type": "unknown",
        "optional": false,
        "description": "任意 JSON 值（对象、数组或基本类型）。"
      },
      {
        "name": "rootLabel",
        "type": "string",
        "optional": true,
        "description": "根节点标签，默认 `root`。",
        "default": "\"root\""
      },
      {
        "name": "defaultExpandedDepth",
        "type": "number",
        "optional": true,
        "description": "初始展开层数：0 仅根收起，1 展开根，2 再展开第一层，默认 1。",
        "default": "1"
      },
      {
        "name": "maxHeight",
        "type": "string",
        "optional": true,
        "description": "内容区最大高度，默认 `24rem`。",
        "default": "\"24rem\""
      },
      {
        "name": "copyable",
        "type": "boolean",
        "optional": true,
        "description": "显示复制按钮，默认 `true`。",
        "default": "true"
      },
      {
        "name": "bordered",
        "type": "boolean",
        "optional": true,
        "description": "是否带边框与底色，默认 `true`。",
        "default": "true"
      },
      {
        "name": "copyLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "copiedLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "emptyLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "expandLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "collapseLabel",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "copy",
        "type": "[text: string]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "QrCode",
    "source": "packages/ui/src/components/data/QrCode.vue",
    "props": [
      {
        "name": "value",
        "type": "string",
        "optional": false,
        "description": "需要编码的文本（网址、文本片段等）。"
      },
      {
        "name": "size",
        "type": "number | string",
        "optional": true,
        "description": "展示尺寸，数字按 px 处理，默认 180。",
        "default": "180"
      },
      {
        "name": "level",
        "type": "QrCodeLevel",
        "optional": true,
        "description": "纠错等级，默认 `M`。",
        "default": "\"M\""
      },
      {
        "name": "margin",
        "type": "number",
        "optional": true,
        "description": "静区宽度（模块数），默认 2。",
        "default": "2"
      },
      {
        "name": "minVersion",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "maxVersion",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "maskPattern",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "boostEcc",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "invert",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "foreground",
        "type": "string",
        "optional": true,
        "description": "深色模块颜色。",
        "default": "\"#000000\""
      },
      {
        "name": "background",
        "type": "string",
        "optional": true,
        "description": "浅色模块颜色。",
        "default": "\"#ffffff\""
      },
      {
        "name": "alt",
        "type": "string",
        "optional": true,
        "description": "无障碍名称，缺省走 `uiConfig.qrcode.alt`。",
        "default": "undefined"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "生成中：覆盖二维码并显示加载态。",
        "default": "false"
      },
      {
        "name": "expired",
        "type": "boolean",
        "optional": true,
        "description": "已过期：覆盖二维码并提供刷新操作。",
        "default": "false"
      },
      {
        "name": "loadingText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "expiredText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "refreshText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "errorText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "downloadable",
        "type": "boolean",
        "optional": true,
        "description": "是否显示下载按钮。",
        "default": "false"
      },
      {
        "name": "downloadName",
        "type": "string",
        "optional": true,
        "description": "下载文件名，默认 `qrcode.svg`。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "refresh",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "download",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "error",
        "type": "[error: unknown]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "List",
    "source": "packages/ui/src/components/data/List.vue",
    "props": [
      {
        "name": "items",
        "type": "readonly unknown[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "itemKey",
        "type": "ListKey",
        "optional": true,
        "description": "列表项主键：字段路径或函数；缺省用索引。",
        "default": "undefined"
      },
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "description",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "loadingText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "loadingRows",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "3"
      },
      {
        "name": "error",
        "type": "string | Error | boolean | null",
        "optional": true,
        "description": "",
        "default": "null"
      },
      {
        "name": "errorText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "retryable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "retryText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "emptyText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "emptyDescription",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "emptyIcon",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"i-lucide-inbox\""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "divided",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "dense",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "selectable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "multiple",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "select",
        "type": "[item: unknown, index: number]",
        "optional": false,
        "description": ""
      },
      {
        "name": "retry",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default",
        "type": "(props: { item: unknown; index: number; selected: boolean; toggle: () => void; }) => unknown",
        "optional": true,
        "description": "列表项内容，作用域含 item / index / selected / toggle。"
      },
      {
        "name": "header",
        "type": "(props: { total: number }) => unknown",
        "optional": true,
        "description": "列表头部整体替换。"
      },
      {
        "name": "actions",
        "type": "(props: { total: number }) => unknown",
        "optional": true,
        "description": "头部右侧操作区。"
      },
      {
        "name": "loading",
        "type": "(props: { rows: number }) => unknown",
        "optional": true,
        "description": "加载态替换。"
      },
      {
        "name": "error",
        "type": "(props: { message: string; error: string | Error | boolean | null | undefined; retry: () => void; }) => unknown",
        "optional": true,
        "description": "错误态替换。"
      },
      {
        "name": "empty",
        "type": "() => unknown",
        "optional": true,
        "description": "空态替换。"
      },
      {
        "name": "footer",
        "type": "(props: { total: number }) => unknown",
        "optional": true,
        "description": "列表底部。"
      }
    ]
  },
  {
    "name": "VirtualList",
    "source": "packages/ui/src/components/data/VirtualList.vue",
    "props": [
      {
        "name": "items",
        "type": "readonly unknown[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "itemHeight",
        "type": "number",
        "optional": true,
        "description": "固定行高（像素），默认 44。",
        "default": "44"
      },
      {
        "name": "height",
        "type": "number | string",
        "optional": true,
        "description": "视口高度：数字按 px，字符串原样作为 CSS 值。",
        "default": "320"
      },
      {
        "name": "overscan",
        "type": "number",
        "optional": true,
        "description": "视口上下额外渲染的条目数，默认 3。",
        "default": "3"
      },
      {
        "name": "itemKey",
        "type": "ListKey",
        "optional": true,
        "description": "列表项主键：字段路径或函数；缺省用索引。",
        "default": "undefined"
      },
      {
        "name": "loading",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "loadingText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "error",
        "type": "string | Error | boolean | null",
        "optional": true,
        "description": "",
        "default": "null"
      },
      {
        "name": "errorText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "retryable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "retryText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "emptyText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "emptyDescription",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "emptyIcon",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"i-lucide-inbox\""
      },
      {
        "name": "selectable",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "multiple",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "select",
        "type": "[item: unknown, index: number]",
        "optional": false,
        "description": ""
      },
      {
        "name": "retry",
        "type": "[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "scroll",
        "type": "[scrollTop: number]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default",
        "type": "(props: { item: unknown; index: number; selected: boolean; toggle: () => void; }) => unknown",
        "optional": true,
        "description": "列表项内容，作用域含 item / index / selected / toggle。"
      },
      {
        "name": "header",
        "type": "(props: { total: number }) => unknown",
        "optional": true,
        "description": ""
      },
      {
        "name": "footer",
        "type": "(props: { total: number }) => unknown",
        "optional": true,
        "description": ""
      },
      {
        "name": "loading",
        "type": "() => unknown",
        "optional": true,
        "description": ""
      },
      {
        "name": "error",
        "type": "(props: { message: string; retry: () => void }) => unknown",
        "optional": true,
        "description": ""
      },
      {
        "name": "empty",
        "type": "() => unknown",
        "optional": true,
        "description": ""
      }
    ]
  },
  {
    "name": "Calendar",
    "source": "packages/ui/src/components/data/Calendar.vue",
    "props": [
      {
        "name": "locale",
        "type": "string",
        "optional": true,
        "description": "区域语言，用于月份与星期文案。",
        "default": "\"zh-CN\""
      },
      {
        "name": "firstDayOfWeek",
        "type": "number",
        "optional": true,
        "description": "一周起始：0 = 周日，1 = 周一。",
        "default": "1"
      },
      {
        "name": "min",
        "type": "CalendarDate",
        "optional": true,
        "description": "可选最早日期。",
        "default": "undefined"
      },
      {
        "name": "max",
        "type": "CalendarDate",
        "optional": true,
        "description": "可选最晚日期。",
        "default": "undefined"
      },
      {
        "name": "disabledDate",
        "type": "(date: CalendarDate) => boolean",
        "optional": true,
        "description": "自定义禁用规则。",
        "default": "undefined"
      },
      {
        "name": "showToday",
        "type": "boolean",
        "optional": true,
        "description": "是否展示「今天」快捷按钮。",
        "default": "true"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "change",
        "type": "[date: CalendarDate]",
        "optional": false,
        "description": ""
      },
      {
        "name": "select",
        "type": "[date: CalendarDate]",
        "optional": false,
        "description": ""
      },
      {
        "name": "month-change",
        "type": "[month: CalendarDate]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "Image",
    "source": "packages/ui/src/components/data/Image.vue",
    "props": [
      {
        "name": "src",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "alt",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "fit",
        "type": "ImageFit",
        "optional": true,
        "description": "对应 `object-fit`。",
        "default": "\"cover\""
      },
      {
        "name": "width",
        "type": "number | string",
        "optional": true,
        "description": "容器宽度：数字按 px，字符串原样作为 CSS 值。",
        "default": "undefined"
      },
      {
        "name": "height",
        "type": "number | string",
        "optional": true,
        "description": "容器高度：数字按 px，字符串原样作为 CSS 值。",
        "default": "undefined"
      },
      {
        "name": "radius",
        "type": "\"none\" | \"sm\" | \"md\" | \"lg\" | \"full\"",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "lazy",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "preview",
        "type": "boolean",
        "optional": true,
        "description": "点击是否打开灯箱预览。",
        "default": "false"
      },
      {
        "name": "placeholder",
        "type": "string",
        "optional": true,
        "description": "加载中的占位图地址。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "load",
        "type": "[event: Event]",
        "optional": false,
        "description": ""
      },
      {
        "name": "error",
        "type": "[event: Event]",
        "optional": false,
        "description": ""
      },
      {
        "name": "preview",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "ImagePreview",
    "source": "packages/ui/src/components/data/ImagePreview.vue",
    "props": [
      {
        "name": "src",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "alt",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "\"\""
      },
      {
        "name": "minScale",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "0.5"
      },
      {
        "name": "maxScale",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "4"
      },
      {
        "name": "zoomStep",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "0.25"
      },
      {
        "name": "rotateStep",
        "type": "number",
        "optional": true,
        "description": "",
        "default": "90"
      },
      {
        "name": "downloadable",
        "type": "boolean",
        "optional": true,
        "description": "是否提供下载按钮。",
        "default": "true"
      },
      {
        "name": "closeOnOverlay",
        "type": "boolean",
        "optional": true,
        "description": "点击遮罩是否关闭。",
        "default": "true"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "close",
        "type": "[]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "AvatarGroup",
    "source": "packages/ui/src/components/data/AvatarGroup.vue",
    "props": [
      {
        "name": "items",
        "type": "AvatarGroupItem[]",
        "optional": false,
        "description": ""
      },
      {
        "name": "max",
        "type": "number",
        "optional": true,
        "description": "最多展示的头像数，超出折叠。",
        "default": "4"
      },
      {
        "name": "size",
        "type": "ControlSize",
        "optional": true,
        "description": "",
        "default": "\"md\""
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "click",
        "type": "[item: AvatarGroupItem, index: number]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "DiffViewer",
    "source": "packages/ui/src/components/data/DiffViewer.vue",
    "props": [
      {
        "name": "before",
        "type": "string",
        "optional": true,
        "description": "变更前文本。",
        "default": "\"\""
      },
      {
        "name": "after",
        "type": "string",
        "optional": true,
        "description": "变更后文本。",
        "default": "\"\""
      },
      {
        "name": "mode",
        "type": "\"unified\" | \"split\"",
        "optional": true,
        "description": "统一视图（单列）或并排视图（左右两列）。",
        "default": "\"unified\""
      },
      {
        "name": "title",
        "type": "string",
        "optional": true,
        "description": "顶部标题，通常为文件名。",
        "default": "\"\""
      },
      {
        "name": "showLineNumbers",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "showStats",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "true"
      },
      {
        "name": "emptyText",
        "type": "string",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "maxHeight",
        "type": "string | number",
        "optional": true,
        "description": "内容区最大高度（数字按 px 处理），超出滚动。",
        "default": "undefined"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "逐槽位覆写类名：root / header / title / stats / body / line / lineNumbers / lineNumber / marker / content / empty / splitRow / splitCell。",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [],
    "slots": [
      {
        "name": "header",
        "type": "(props: { stats: ReturnType<typeof diffStats>; added: number; removed: number; }) => unknown",
        "optional": true,
        "description": ""
      },
      {
        "name": "empty",
        "type": "() => unknown",
        "optional": true,
        "description": ""
      }
    ]
  },
  {
    "name": "Kanban",
    "source": "packages/ui/src/components/data/Kanban.vue",
    "props": [
      {
        "name": "disabled",
        "type": "boolean",
        "optional": true,
        "description": "",
        "default": "false"
      },
      {
        "name": "ui",
        "type": "UIProp",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "class",
        "type": "ClassValue",
        "optional": true,
        "description": ""
      }
    ],
    "emits": [
      {
        "name": "move",
        "type": "[event: KanbanMoveEvent]",
        "optional": false,
        "description": ""
      },
      {
        "name": "change",
        "type": "[columns: KanbanColumn[]]",
        "optional": false,
        "description": ""
      }
    ],
    "slots": []
  },
  {
    "name": "Can",
    "source": "packages/ui/src/components/permission/Can.vue",
    "props": [
      {
        "name": "permission",
        "type": "string | readonly string[]",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "role",
        "type": "string | readonly string[]",
        "optional": true,
        "description": "",
        "default": "undefined"
      },
      {
        "name": "mode",
        "type": "AccessMode",
        "optional": true,
        "description": "",
        "default": "\"any\""
      },
      {
        "name": "reverse",
        "type": "boolean",
        "optional": true,
        "description": "反转判定：不具备权限时渲染默认插槽。",
        "default": "false"
      }
    ],
    "emits": [],
    "slots": []
  }
];
