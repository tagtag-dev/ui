export interface ChunkGroup {
  name: string;
  test: RegExp;
}

export function createChunkGroups(): ChunkGroup[] {
  return [
    {
      name: "vue",
      test: /[\\/]node_modules[\\/](?:@vue[\\/]|vue[\\/]|vue-router[\\/]|pinia[\\/]|@vueuse[\\/])/,
    },
    {
      name: "reka",
      test: /[\\/]node_modules[\\/]reka-ui[\\/]/,
    },
    {
      name: "nuxt",
      test: /[\\/]node_modules[\\/]@nuxt(?:js)?[\\/]/,
    },
    {
      // @tagjs/ui 所在目录下还挂着 @nuxt/ui、reka-ui 等依赖，所以必须排在 nuxt / reka 之后，
      // 否则会把它们整包吞进来；iconify 等基础依赖并入 ui 一起缓存。
      name: "ui",
      test: /[\\/](?:node_modules[\\/]@tagjs[\\/]ui[\\/]|node_modules[\\/](?:@iconify[\\/]|@floating-ui[\\/]|@internationalized[\\/]))/,
    },
    {
      name: "vendor",
      test: /[\\/]node_modules[\\/]/,
    },
  ];
}
