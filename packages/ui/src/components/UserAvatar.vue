<script setup lang="ts">
/**
 * 全站统一的「人」标记：按身份键派生色相 + 首字。
 * 同一个人在侧栏、列表里必须长得一样，因此与列表共用 hueFromString 散列。
 */
import { computed, ref, watch } from "vue";
import { hueFromString } from "@tagtag/core";
import { uiConfig } from "../config";

const props = withDefaults(
  defineProps<{
    id?: string | null;
    name?: string | null;
    /** 头像图片地址；加载失败时自动回退到首字。 */
    src?: string | null;
    size?: "sm" | "md" | "lg";
    labelled?: boolean;
  }>(),
  { id: "", name: "", src: "", size: "md", labelled: false },
);

const initial = computed(() => (props.name || props.id || "?").trim().charAt(0).toUpperCase());
const hue = computed(() => String(hueFromString(props.id || props.name || "")));

const failed = ref(false);
watch(
  () => props.src,
  () => {
    failed.value = false;
  },
);
const showImage = computed(() => Boolean(props.src) && !failed.value);

const sizeClass = computed(
  () =>
    ({
      sm: "size-7 text-11",
      md: "size-8 text-xs",
      lg: "size-9 text-sm",
    })[props.size],
);
</script>

<template>
  <span
    class="accent-tile grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold"
    :class="sizeClass"
    :style="{ '--accent-h': hue }"
    :aria-hidden="labelled ? undefined : 'true'"
    :aria-label="labelled ? name || id || uiConfig.common.user : undefined"
    :role="labelled ? 'img' : undefined"
  >
    <img
      v-if="showImage"
      :src="props.src ?? undefined"
      alt=""
      class="size-full object-cover"
      @error="failed = true"
    />
    <template v-else>{{ initial }}</template>
  </span>
</template>
