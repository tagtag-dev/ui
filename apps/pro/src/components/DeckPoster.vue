<script setup lang="ts">
import { useId } from "vue";

const uid = useId();

withDefaults(
  defineProps<{
    /** 封面主视觉：表单设计器 / 流程设计器。 */
    variant?: "form" | "flow";
  }>(),
  { variant: "form" },
);

const formPalette = ["输入框", "下拉选择", "日期选择", "数字输入", "开关", "文本域"];
const flowPalette = ["审批节点", "条件分支", "并行网关", "抄送节点", "服务节点", "结束节点"];
</script>

<template>
  <div class="biz-window relative overflow-hidden">
    <!-- 窗口标题栏 -->
    <div class="biz-window-bar flex h-10 items-center gap-3 px-4">
      <div class="flex items-center gap-1.5" aria-hidden="true">
        <span class="biz-window-dot" />
        <span class="biz-window-dot" />
        <span class="biz-window-dot" />
      </div>
      <div
        class="biz-address mx-auto flex h-6 w-48 items-center justify-center gap-1.5 text-10 text-muted sm:w-64"
      >
        <UIcon name="i-lucide-lock" class="size-2.5 text-dimmed" />
        <span class="vz-mono">pro.tagtag.dev/{{ variant === "flow" ? "flow" : "designer" }}</span>
      </div>
      <span
        class="vz-mono hidden rounded-none border border-default px-1.5 py-0.5 text-10 font-semibold text-primary sm:inline"
      >
        LIVE
      </span>
    </div>

    <!-- 工作台三栏 -->
    <div class="grid grid-cols-[92px_minmax(0,1fr)] sm:grid-cols-[104px_minmax(0,1fr)_124px]">
      <!-- 左：物料栏 -->
      <div class="border-r border-default bg-muted/40 p-2.5">
        <p class="vz-mono px-1 text-10 font-medium text-dimmed">物料库</p>
        <div class="mt-2.5 space-y-1.5">
          <div
            v-for="(item, idx) in variant === 'flow' ? flowPalette : formPalette"
            :key="item"
            class="flex items-center gap-1.5 rounded-none border border-default bg-default px-1.5 py-1.5 text-10 text-highlighted"
          >
            <span
              class="size-1.5 shrink-0 rounded-none"
              :class="
                idx % 3 === 0 ? 'bg-primary' : idx % 3 === 1 ? 'bg-inverted/30' : 'bg-accented'
              "
            />
            <span class="truncate">{{ item }}</span>
          </div>
        </div>
      </div>

      <!-- 中：画布 -->
      <div
        class="biz-canvas-grid relative flex min-h-[264px] items-center justify-center p-4 sm:min-h-[296px] sm:p-5"
        :class="variant === 'flow' ? 'pb-10' : ''"
      >
        <!-- 表单微缩界面 -->
        <div
          v-if="variant === 'form'"
          class="biz-mini-panel relative w-full max-w-[300px] rounded-none p-3.5"
        >
          <div class="flex items-center justify-between border-b border-default pb-2.5">
            <div>
              <p class="text-xs font-semibold text-highlighted">员工请假申请</p>
              <p class="vz-mono mt-0.5 text-10 text-muted">leave-request.schema.json</p>
            </div>
            <span
              class="vz-mono rounded-none border border-default px-1.5 py-0.5 text-10 font-medium text-muted"
              >草稿</span
            >
          </div>

          <div class="mt-3 grid grid-cols-2 gap-2.5">
            <div>
              <p class="text-10 text-muted">申请人</p>
              <div class="biz-mini-input mt-1 flex h-6 items-center px-2 text-10 text-highlighted">
                张三
              </div>
            </div>
            <div>
              <p class="text-10 text-muted">所属部门</p>
              <div
                class="biz-mini-input mt-1 flex h-6 items-center justify-between px-2 text-10 text-highlighted"
              >
                产品研发
                <UIcon name="i-lucide-chevron-down" class="size-2.5 text-dimmed" />
              </div>
            </div>
            <div>
              <p class="text-10 text-muted">请假类型</p>
              <div
                class="biz-mini-input mt-1 flex h-6 items-center justify-between px-2 text-10 text-highlighted"
              >
                年假
                <UIcon name="i-lucide-chevron-down" class="size-2.5 text-dimmed" />
              </div>
            </div>
            <div>
              <p class="text-10 text-muted">请假天数</p>
              <div class="biz-mini-input mt-1 flex h-6 items-center px-2 text-10 text-highlighted">
                2
              </div>
            </div>
          </div>

          <div class="mt-2.5">
            <p class="text-10 text-muted">请假事由</p>
            <div class="biz-mini-input mt-1 h-10 p-2 text-10 leading-3.5 text-muted">
              家中有事，申请年假两天，工作已交接。
            </div>
          </div>

          <div class="mt-3 flex items-center justify-between">
            <span class="flex items-center gap-1 text-10 text-muted">
              <span class="h-2.5 w-4 rounded-none bg-primary p-0.5">
                <span class="block size-1.5 rounded-none biz-knob" />
              </span>
              需要主管审批
            </span>
            <span
              class="rounded-none px-2.5 py-1 text-10 font-semibold"
              :style="{ background: 'var(--biz-cta-bg)', color: 'var(--biz-cta-text)' }"
              >提交申请</span
            >
          </div>

          <!-- 选中态描边 -->
          <div
            class="pointer-events-none absolute -inset-1.5 rounded-none border border-dashed border-primary/45"
          />
        </div>

        <!-- 流程微缩界面（SVG 精确对齐连线，节点两端留白） -->
        <div v-else class="relative w-full max-w-[400px]">
          <svg viewBox="0 0 440 236" class="w-full" role="img" aria-label="审批流程示意">
            <defs>
              <marker
                :id="`${uid}-arrow`"
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="5"
                markerHeight="5"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 Z" class="fill-(--ui-text-dimmed)" />
              </marker>
              <marker
                :id="`${uid}-arrow-active`"
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="5"
                markerHeight="5"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 Z" class="fill-(--ui-primary)" />
              </marker>
            </defs>

            <path
              d="M 94 118 L 116 118"
              class="stroke-(--ui-text-dimmed)"
              stroke-width="1.2"
              :marker-end="`url(#${uid}-arrow)`"
            />
            <path
              d="M 212 118 L 234 118"
              class="stroke-(--ui-primary)"
              stroke-width="1.6"
              :marker-end="`url(#${uid}-arrow-active)`"
            />
            <path
              d="M 330 110 C 341 110, 337 54, 346 54"
              class="stroke-(--ui-text-dimmed)"
              stroke-width="1.2"
              fill="none"
              :marker-end="`url(#${uid}-arrow)`"
            />
            <path
              d="M 330 126 C 341 126, 337 182, 346 182"
              class="stroke-(--ui-text-dimmed)"
              stroke-width="1.2"
              fill="none"
              :marker-end="`url(#${uid}-arrow)`"
            />

            <!-- 节点 1 -->
            <rect
              x="4"
              y="98"
              width="84"
              height="40"
              class="fill-(--ui-bg-elevated) stroke-(--ui-border)"
              stroke-width="1"
            />
            <rect x="13" y="109" width="6" height="6" class="fill-(--ui-success)" />
            <text
              x="25"
              y="115"
              font-size="10"
              font-weight="600"
              class="fill-(--ui-text-highlighted)"
            >
              发起申请
            </text>
            <text x="16" y="130" font-size="8" class="fill-(--ui-text-muted)">表单提交触发</text>

            <!-- 节点 2 -->
            <rect
              x="122"
              y="98"
              width="84"
              height="40"
              class="fill-(--ui-bg-elevated) stroke-(--ui-primary)"
              stroke-width="1.4"
            />
            <rect x="131" y="109" width="6" height="6" class="fill-(--ui-primary)" />
            <text
              x="143"
              y="115"
              font-size="10"
              font-weight="600"
              class="fill-(--ui-text-highlighted)"
            >
              主管审批
            </text>
            <text x="134" y="130" font-size="8" class="fill-(--ui-text-muted)">会签 · 2 人</text>

            <!-- 节点 3 -->
            <rect
              x="240"
              y="98"
              width="84"
              height="40"
              class="fill-(--ui-bg-elevated) stroke-(--ui-border)"
              stroke-width="1"
            />
            <rect x="249" y="109" width="6" height="6" class="fill-(--ui-primary)" />
            <text
              x="261"
              y="115"
              font-size="10"
              font-weight="600"
              class="fill-(--ui-text-highlighted)"
            >
              天数 &gt; 3？
            </text>
            <text x="252" y="130" font-size="8" class="fill-(--ui-text-muted)">表达式分流</text>

            <!-- 节点 4 -->
            <rect
              x="352"
              y="34"
              width="84"
              height="40"
              class="fill-(--ui-bg-elevated) stroke-(--ui-border)"
              stroke-width="1"
            />
            <rect x="361" y="45" width="6" height="6" class="fill-(--ui-primary)" />
            <text
              x="373"
              y="51"
              font-size="10"
              font-weight="600"
              class="fill-(--ui-text-highlighted)"
            >
              人事 / 财务
            </text>
            <text x="364" y="66" font-size="8" class="fill-(--ui-text-muted)">并行审批</text>

            <!-- 节点 5 -->
            <rect
              x="352"
              y="162"
              width="84"
              height="40"
              class="fill-(--ui-bg-elevated) stroke-(--ui-border)"
              stroke-width="1"
            />
            <rect x="361" y="173" width="6" height="6" class="fill-(--ui-text-dimmed)" />
            <text
              x="373"
              y="179"
              font-size="10"
              font-weight="600"
              class="fill-(--ui-text-highlighted)"
            >
              直接归档
            </text>
            <text x="364" y="194" font-size="8" class="fill-(--ui-text-muted)">自动结束</text>

            <!-- 选中标签 -->
            <rect x="132" y="77" width="64" height="15" class="fill-(--ui-primary)" />
            <text
              x="164"
              y="87.5"
              text-anchor="middle"
              font-size="8"
              class="fill-(--ui-text-inverted)"
            >
              当前待办节点
            </text>
          </svg>
        </div>

        <!-- 悬浮校验提示 -->
        <div
          class="biz-float-card absolute right-2.5 bottom-2.5 flex items-center gap-1.5 rounded-none px-2.5 py-1.5 text-10 text-highlighted sm:right-3 sm:bottom-3"
        >
          <UIcon name="i-lucide-circle-check" class="size-3.5 text-success" aria-hidden="true" />
          <span>{{ variant === "flow" ? "Flow 校验通过" : "Schema 校验通过" }}</span>
        </div>
      </div>

      <!-- 右：属性栏 -->
      <div class="hidden border-l border-default bg-muted/40 p-3 sm:block">
        <p class="vz-mono text-10 font-medium text-dimmed">属性配置</p>
        <div class="mt-3 space-y-3">
          <div>
            <p class="text-10 text-muted">标识名称</p>
            <div class="biz-mini-input vz-mono mt-1 h-6 px-2 text-10 leading-6 text-muted">
              {{ variant === "flow" ? "approver" : "leaveType" }}
            </div>
          </div>
          <div>
            <p class="text-10 text-muted">栅格宽度</p>
            <div class="mt-2 flex items-center gap-1.5">
              <span class="h-1 flex-1 rounded-none bg-accented">
                <span class="block h-1 w-2/3 rounded-none bg-primary" />
              </span>
              <span class="vz-mono text-10 text-muted">12</span>
            </div>
          </div>
          <div class="flex items-center justify-between text-10 text-muted">
            <span>必填校验</span>
            <span class="h-3 w-5 rounded-none bg-primary p-0.5"
              ><span class="ml-auto block size-2 rounded-none biz-knob"
            /></span>
          </div>
          <div class="flex items-center justify-between text-10 text-muted">
            <span>禁用状态</span>
            <span class="h-3 w-5 rounded-none bg-accented p-0.5"
              ><span class="block size-2 rounded-none biz-knob"
            /></span>
          </div>
        </div>
        <div
          class="mt-4 rounded-none border border-primary/20 bg-primary/5 p-2 text-10 leading-3.5 text-primary"
        >
          声明式规则实时编译
        </div>
      </div>
    </div>

    <!-- 状态栏 -->
    <div
      class="vz-mono flex h-8 items-center justify-between border-t border-default bg-muted/40 px-3.5 text-10 text-muted"
    >
      <span>Protocol v1 · JSON</span>
      <span>{{ variant === "flow" ? "10 节点 · 10 连线" : "24 栅格 · 响应式" }}</span>
    </div>
  </div>
</template>
