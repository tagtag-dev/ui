<script setup lang="ts">
// 品牌吉祥物：内联 docs/brand/tagtag-mascot.svg，颜色跟随主题令牌，无外边距。
</script>

<template>
  <span
    class="inline-block shrink-0 [&>svg]:block [&>svg]:h-full [&>svg]:w-full"
    style="
      --tagtag-mascot-ink: var(--ui-text-highlighted);
      --tagtag-mascot-surface: var(--ui-bg);
      --tagtag-mascot-tint: color-mix(in oklab, var(--ui-primary) 26%, var(--ui-bg));
      --tagtag-mascot-eye: var(--ui-text-highlighted);
      --tagtag-mascot-blush: color-mix(in oklab, var(--ui-primary) 38%, var(--ui-bg));
    "
  >
    <svg viewBox="11 15 144 125" fill="none" aria-hidden="true" focusable="false">
      <g transform="translate(-22 -16)">
        <g transform="rotate(-12 87 77)">
          <rect
            x="44"
            y="34"
            width="86"
            height="86"
            rx="20"
            transform="translate(13.05 11.55) scale(.85)"
            fill="var(--tagtag-mascot-tint, #C7D2FE)"
            stroke="var(--tagtag-mascot-ink, #4338CA)"
            stroke-width="5"
          />
        </g>
      </g>
      <path
        d="M48 96Q26 104 22 116"
        stroke="var(--tagtag-mascot-ink, #4338CA)"
        stroke-width="7"
        stroke-linecap="round"
      />
      <circle
        cx="21"
        cy="119"
        r="7"
        fill="var(--tagtag-mascot-surface, #FFFFFF)"
        stroke="var(--tagtag-mascot-ink, #4338CA)"
        stroke-width="5"
      />
      <path
        d="M126 58Q142 46 144 32"
        stroke="var(--tagtag-mascot-ink, #4338CA)"
        stroke-width="7"
        stroke-linecap="round"
      />
      <circle
        cx="145"
        cy="29"
        r="7"
        fill="var(--tagtag-mascot-surface, #FFFFFF)"
        stroke="var(--tagtag-mascot-ink, #4338CA)"
        stroke-width="5"
      />
      <path
        d="M67 118V134M107 118V134"
        stroke="var(--tagtag-mascot-ink, #4338CA)"
        stroke-width="10"
        stroke-linecap="round"
      />
      <rect
        x="44"
        y="34"
        width="86"
        height="86"
        rx="20"
        fill="var(--tagtag-mascot-surface, #FFFFFF)"
        stroke="var(--tagtag-mascot-ink, #4338CA)"
        stroke-width="6"
      />
      <circle cx="57" cy="82" r="5" fill="var(--tagtag-mascot-blush, #C7D2FE)" />
      <circle cx="117" cy="82" r="5" fill="var(--tagtag-mascot-blush, #C7D2FE)" />
      <circle cx="71" cy="65" r="6" fill="var(--tagtag-mascot-eye, #312E81)" />
      <circle cx="103" cy="65" r="6" fill="var(--tagtag-mascot-eye, #312E81)" />
      <circle cx="73" cy="62.8" r="1.8" fill="var(--tagtag-mascot-surface, #FFFFFF)" />
      <circle cx="105" cy="62.8" r="1.8" fill="var(--tagtag-mascot-surface, #FFFFFF)" />
      <path
        d="M69 85Q87 97 105 85"
        stroke="var(--tagtag-mascot-ink, #4338CA)"
        stroke-width="5"
        stroke-linecap="round"
      />
    </svg>
  </span>
</template>
