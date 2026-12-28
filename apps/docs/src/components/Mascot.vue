<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = withDefaults(
  defineProps<{
    pose?: "sit" | "walk" | "peek" | "cheer" | "lost" | "perch";
    /** 眼神朝向，走动时跟随移动方向。 */
    look?: "center" | "left" | "right";
    /** 深色模式下戴墨镜。 */
    shades?: boolean;
    /** 非坐姿时也保留垂下的双腿（用于坐姿切换欢呼时不丢腿）。 */
    legs?: boolean;
  }>(),
  { pose: "sit", look: "center", shades: false, legs: false },
);

type MascotMood = {
  eyes: "open" | "closed";
  mouth: "smile" | "open";
  look: "center" | "left" | "right";
  hold: number;
};

/** 坐在窗沿发呆时的表情循环：看看左边、眯眼笑一下、看看右边、开心张嘴。 */
const IDLE_MOODS: readonly MascotMood[] = [
  { eyes: "open", mouth: "smile", look: "center", hold: 4200 },
  { eyes: "open", mouth: "smile", look: "left", hold: 3600 },
  { eyes: "closed", mouth: "smile", look: "center", hold: 2800 },
  { eyes: "open", mouth: "smile", look: "center", hold: 3000 },
  { eyes: "open", mouth: "smile", look: "right", hold: 3600 },
  { eyes: "closed", mouth: "open", look: "center", hold: 3200 },
];

const reduceMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const moodIndex = ref(0);
const blinking = ref(false);
let moodTimer: number | undefined;
let blinkTimer: number | undefined;
let blinkOffTimer: number | undefined;

const idleActive = computed(() => props.pose === "perch");
const idleMood = computed<MascotMood>(() =>
  idleActive.value
    ? (IDLE_MOODS[moodIndex.value] ?? IDLE_MOODS[0])
    : { eyes: "open", mouth: "smile", look: props.look, hold: 0 },
);
const effectiveLook = computed(() => idleMood.value.look);

function nextMood(): void {
  moodTimer = window.setTimeout(() => {
    moodIndex.value = (moodIndex.value + 1) % IDLE_MOODS.length;
    nextMood();
  }, idleMood.value.hold);
}

function scheduleBlink(): void {
  blinkTimer = window.setTimeout(
    () => {
      if (idleActive.value && idleMood.value.eyes === "open") {
        blinking.value = true;
        blinkOffTimer = window.setTimeout(() => {
          blinking.value = false;
        }, 140);
      }
      scheduleBlink();
    },
    2800 + Math.random() * 3200,
  );
}

function clearTimers(): void {
  window.clearTimeout(moodTimer);
  window.clearTimeout(blinkTimer);
  window.clearTimeout(blinkOffTimer);
}

function startIdle(): void {
  clearTimers();
  moodIndex.value = 0;
  blinking.value = false;
  if (!idleActive.value || reduceMotion) return;
  nextMood();
  scheduleBlink();
}

watch(idleActive, startIdle);
onMounted(startIdle);
onBeforeUnmount(clearTimers);
</script>

<template>
  <svg
    viewBox="38 -7 164 157"
    fill="none"
    aria-hidden="true"
    focusable="false"
    :class="`mascot mascot--${pose}`"
    style="
      --mascot-ink: var(--ui-text-highlighted);
      --mascot-surface: var(--ui-bg);
      --mascot-tint: color-mix(in oklab, var(--ui-primary) 26%, var(--ui-bg));
      --mascot-eye: var(--ui-text-highlighted);
      --mascot-blush: color-mix(in oklab, var(--ui-primary) 38%, var(--ui-bg));
      --mascot-lens: color-mix(in oklab, var(--ui-primary) 34%, #0b1020);
    "
  >
    <rect
      x="72"
      y="4"
      width="88"
      height="88"
      rx="18"
      transform="rotate(-10 120 60)"
      fill="var(--mascot-tint, #C7D2FE)"
      stroke="var(--mascot-ink, #4338CA)"
      stroke-width="6"
    />

    <template v-if="pose === 'perch'">
      <g class="mascot-leg mascot-leg-left">
        <path
          d="M104 90Q112 102 112 108Q112 116 107 120"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="9"
          stroke-linecap="round"
        />
        <circle
          cx="105"
          cy="124"
          r="7"
          fill="var(--mascot-surface, #FFFFFF)"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="5"
        />
      </g>
      <g class="mascot-leg mascot-leg-right">
        <path
          d="M136 90Q144 102 144 108Q144 116 139 120"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="9"
          stroke-linecap="round"
        />
        <circle
          cx="141"
          cy="124"
          r="7"
          fill="var(--mascot-surface, #FFFFFF)"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="5"
        />
      </g>
    </template>
    <template v-else-if="pose === 'sit' || pose === 'walk' || legs">
      <g class="mascot-leg mascot-leg-left">
        <path
          d="M104 90Q100 108 96 122"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="9"
          stroke-linecap="round"
        />
        <circle
          cx="94"
          cy="126"
          r="7"
          fill="var(--mascot-surface, #FFFFFF)"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="5"
        />
      </g>
      <g class="mascot-leg mascot-leg-right">
        <path
          d="M136 90Q140 108 144 122"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="9"
          stroke-linecap="round"
        />
        <circle
          cx="146"
          cy="126"
          r="7"
          fill="var(--mascot-surface, #FFFFFF)"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="5"
        />
      </g>
    </template>

    <!-- 左臂 -->
    <template v-if="pose === 'cheer'">
      <path
        d="M84 34Q64 22 54 12"
        stroke="var(--mascot-ink, #4338CA)"
        stroke-width="8"
        stroke-linecap="round"
      />
      <circle
        cx="50"
        cy="8"
        r="7"
        fill="var(--mascot-surface, #FFFFFF)"
        stroke="var(--mascot-ink, #4338CA)"
        stroke-width="5"
      />
    </template>
    <template v-else-if="pose === 'perch'">
      <g class="mascot-arm mascot-arm-left">
        <path
          d="M82 86Q75 88 71 91"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="8"
          stroke-linecap="round"
        />
        <circle
          cx="69"
          cy="93"
          r="7"
          fill="var(--mascot-surface, #FFFFFF)"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="5"
        />
      </g>
    </template>
    <template v-else>
      <g class="mascot-arm mascot-arm-left">
        <path
          d="M82 86Q66 96 62 102"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="8"
          stroke-linecap="round"
        />
        <circle
          cx="60"
          cy="106"
          r="7"
          fill="var(--mascot-surface, #FFFFFF)"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="5"
        />
      </g>
    </template>

    <!-- 右臂 -->
    <template v-if="pose === 'cheer'">
      <path
        d="M156 34Q176 22 186 12"
        stroke="var(--mascot-ink, #4338CA)"
        stroke-width="8"
        stroke-linecap="round"
      />
      <circle
        cx="190"
        cy="8"
        r="7"
        fill="var(--mascot-surface, #FFFFFF)"
        stroke="var(--mascot-ink, #4338CA)"
        stroke-width="5"
      />
    </template>
    <template v-else-if="pose === 'perch'">
      <g class="mascot-arm mascot-arm-right">
        <path
          d="M158 86Q165 88 169 91"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="8"
          stroke-linecap="round"
        />
        <circle
          cx="171"
          cy="93"
          r="7"
          fill="var(--mascot-surface, #FFFFFF)"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="5"
        />
      </g>
    </template>
    <template v-else-if="pose === 'lost'">
      <g class="mascot-arm-scratch">
        <path
          d="M158 76Q172 60 170 32"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="8"
          stroke-linecap="round"
        />
        <circle
          cx="170"
          cy="26"
          r="6.5"
          fill="var(--mascot-surface, #FFFFFF)"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="5"
        />
      </g>
    </template>
    <template v-else>
      <g class="mascot-arm mascot-arm-right">
        <path
          d="M158 86Q174 96 178 102"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="8"
          stroke-linecap="round"
        />
        <circle
          cx="180"
          cy="106"
          r="7"
          fill="var(--mascot-surface, #FFFFFF)"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="5"
        />
      </g>
    </template>

    <g v-if="pose === 'lost'" class="mascot-question">
      <path
        d="M56 22C56 12 67 12 67 22C67 28 62 29 62 34"
        stroke="var(--mascot-ink, #4338CA)"
        stroke-width="4.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle cx="62" cy="41" r="2.75" fill="var(--mascot-ink, #4338CA)" />
    </g>

    <rect
      x="78"
      y="12"
      width="84"
      height="84"
      rx="18"
      fill="var(--mascot-surface, #FFFFFF)"
      stroke="var(--mascot-ink, #4338CA)"
      stroke-width="6"
    />
    <circle cx="92" cy="55" r="4.5" fill="var(--mascot-blush, #C7D2FE)" />
    <circle cx="148" cy="55" r="4.5" fill="var(--mascot-blush, #C7D2FE)" />

    <g class="mascot-face" :class="{ 'mascot-face--hidden': pose === 'cheer' || pose === 'lost' }">
      <g
        class="mascot-eyes"
        :class="[
          effectiveLook === 'center' ? undefined : `mascot-eyes--${effectiveLook}`,
          { 'is-hidden': idleMood.eyes === 'closed', 'is-blinked': blinking },
        ]"
      >
        <circle cx="106" cy="44" r="5.5" fill="var(--mascot-eye, #312E81)" />
        <circle cx="134" cy="44" r="5.5" fill="var(--mascot-eye, #312E81)" />
        <circle cx="107.7" cy="42.1" r="1.7" fill="var(--mascot-surface, #FFFFFF)" />
        <circle cx="135.7" cy="42.1" r="1.7" fill="var(--mascot-surface, #FFFFFF)" />
      </g>
      <g
        class="mascot-happy-eyes"
        :class="{ 'is-on': idleMood.eyes === 'closed' }"
        stroke="var(--mascot-eye, #312E81)"
        stroke-width="3.5"
        stroke-linecap="round"
      >
        <path d="M100 46Q106 40 112 46M128 46Q134 40 140 46" />
      </g>
      <g
        class="mascot-mouth"
        :class="effectiveLook === 'center' ? undefined : `mascot-mouth--${effectiveLook}`"
      >
        <path
          v-if="pose === 'walk'"
          d="M106 60Q120 78 134 60Q120 65 106 60Z"
          fill="var(--mascot-eye, #312E81)"
        />
        <path
          v-else
          class="mascot-mouth-smile"
          :class="{ 'is-hidden': idleMood.mouth === 'open' }"
          d="M102 60Q120 71 138 60"
          stroke="var(--mascot-ink, #4338CA)"
          stroke-width="5"
          stroke-linecap="round"
        />
        <path
          v-if="pose !== 'walk'"
          class="mascot-mouth-open"
          :class="{ 'is-on': idleMood.mouth === 'open' }"
          d="M102 58Q120 80 138 58Z"
          fill="var(--mascot-eye, #312E81)"
        />
      </g>
    </g>

    <template v-if="pose === 'cheer'">
      <path
        d="M100 46Q106 40 112 46M128 46Q134 40 140 46"
        stroke="var(--mascot-eye, #312E81)"
        stroke-width="3.5"
        stroke-linecap="round"
      />
      <path d="M102 58Q120 80 138 58Z" fill="var(--mascot-eye, #312E81)" />
    </template>
    <template v-else-if="pose === 'lost'">
      <circle cx="106" cy="45" r="4.5" fill="var(--mascot-eye, #312E81)" />
      <circle cx="134" cy="45" r="4.5" fill="var(--mascot-eye, #312E81)" />
      <circle
        cx="120"
        cy="64"
        r="5"
        fill="none"
        stroke="var(--mascot-ink, #4338CA)"
        stroke-width="4"
      />
    </template>

    <g v-if="shades" class="mascot-shades">
      <rect x="94" y="36" width="52" height="16" rx="8" fill="var(--mascot-lens, #1E1B4B)" />
      <path
        d="M103 40.5l4 4M127 40.5l4 4"
        stroke="#FFFFFF"
        stroke-width="1.8"
        stroke-linecap="round"
        opacity="0.6"
      />
    </g>
  </svg>
</template>

<style scoped>
.mascot {
  transform-box: fill-box;
  transform-origin: bottom center;
}

.mascot-face--hidden {
  opacity: 0;
}

.mascot-eyes {
  transform-box: fill-box;
  transform-origin: center;
  scale: 1 1;
  transition:
    transform 0.45s ease,
    scale 0.12s ease,
    opacity 0.7s ease;
}

.mascot-eyes--left {
  transform: translateX(-2.6px);
}

.mascot-eyes--right {
  transform: translateX(2.6px);
}

.mascot-eyes.is-hidden {
  opacity: 0;
}

.mascot-eyes.is-blinked {
  scale: 1 0.12;
}

.mascot-happy-eyes {
  opacity: 0;
  transition: opacity 0.7s ease;
}

.mascot-happy-eyes.is-on {
  opacity: 1;
}

.mascot-mouth {
  transform-box: fill-box;
  transform-origin: center;
  transition: transform 0.45s ease;
}

.mascot-mouth--left {
  transform: translateX(-1.4px) rotate(-2deg);
}

.mascot-mouth--right {
  transform: translateX(1.4px) rotate(2deg);
}

.mascot-mouth-smile,
.mascot-mouth-open {
  transition: opacity 0.7s ease;
}

.mascot-mouth-smile.is-hidden {
  opacity: 0;
}

.mascot-mouth-open {
  opacity: 0;
}

.mascot-mouth-open.is-on {
  opacity: 1;
}

.mascot--perch .mascot-eyes {
  transition-duration: 0.8s, 0.12s, 0.8s;
}

.mascot--perch .mascot-mouth {
  transition-duration: 0.8s;
}

.mascot--sit .mascot-leg {
  transform-box: fill-box;
  transform-origin: top center;
  animation: mascot-leg-swing 3.8s var(--ease-in-out) infinite;
}

.mascot--sit .mascot-leg-right {
  animation-delay: -1.9s;
}

.mascot--perch .mascot-leg {
  transform-box: view-box;
  animation: mascot-perch-swing 4.6s var(--ease-in-out) infinite;
}

.mascot--perch .mascot-leg-left {
  transform-origin: 104px 90px;
}

.mascot--perch .mascot-leg-right {
  transform-origin: 136px 90px;
  animation-delay: -2.3s;
}

.mascot--walk {
  animation: mascot-walk-bob 0.58s var(--ease-in-out) infinite;
}

.mascot--walk .mascot-leg {
  transform-box: view-box;
  animation: mascot-step 0.58s var(--ease-in-out) infinite;
}

.mascot--walk .mascot-leg-left {
  transform-origin: 104px 90px;
}

.mascot--walk .mascot-leg-right {
  transform-origin: 136px 90px;
}

.mascot--walk .mascot-arm {
  transform-box: view-box;
}

.mascot--walk .mascot-arm-left {
  transform-origin: 82px 86px;
  animation: mascot-arm-swing 0.58s var(--ease-in-out) infinite;
}

.mascot--walk .mascot-arm-right {
  transform-origin: 158px 86px;
  animation: mascot-arm-swing 0.58s var(--ease-in-out) infinite reverse;
}

.mascot--peek {
  animation: mascot-peek 4.5s var(--ease-in-out) infinite;
}

.mascot--cheer {
  animation: mascot-cheer 0.42s var(--ease-in-out) 3;
}

.mascot--lost .mascot-arm-scratch {
  transform-box: fill-box;
  transform-origin: bottom left;
  animation: mascot-scratch 2.6s var(--ease-in-out) infinite;
}

.mascot--lost .mascot-question {
  transform-box: fill-box;
  transform-origin: center;
  animation: mascot-question 2.6s var(--ease-in-out) infinite;
}

@keyframes mascot-leg-swing {
  0%,
  100% {
    transform: rotate(-3deg);
  }
  50% {
    transform: rotate(3deg);
  }
}

@keyframes mascot-perch-swing {
  0%,
  100% {
    transform: rotate(-4.5deg);
  }
  50% {
    transform: rotate(4.5deg);
  }
}

@keyframes mascot-step {
  0%,
  100% {
    transform: rotate(-20deg);
  }
  50% {
    transform: rotate(20deg);
  }
}

@keyframes mascot-arm-swing {
  0%,
  100% {
    transform: rotate(-10deg);
  }
  50% {
    transform: rotate(10deg);
  }
}

@keyframes mascot-walk-bob {
  0%,
  100% {
    transform: translateY(0.8px);
  }
  50% {
    transform: translateY(-0.8px);
  }
}

@keyframes mascot-peek {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-3px);
  }
}

@keyframes mascot-cheer {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }
  40% {
    transform: translateY(-6px) scale(1.02);
  }
}

@keyframes mascot-scratch {
  0%,
  100% {
    transform: rotate(0deg);
  }
  50% {
    transform: rotate(7deg);
  }
}

@keyframes mascot-question {
  0%,
  100% {
    transform: translateY(0);
    opacity: 0.8;
  }
  50% {
    transform: translateY(-3px);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mascot,
  .mascot-leg,
  .mascot-arm,
  .mascot-arm-scratch,
  .mascot-question {
    animation: none;
  }

  .mascot-eyes,
  .mascot-mouth,
  .mascot-happy-eyes,
  .mascot-mouth-smile,
  .mascot-mouth-open {
    transition: none;
  }

  .mascot-eyes--left,
  .mascot-eyes--right {
    transform: none;
  }

  .mascot-mouth {
    transition: none;
  }

  .mascot-mouth--left,
  .mascot-mouth--right {
    transform: none;
  }
}
</style>
