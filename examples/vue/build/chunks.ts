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
      name: "nuxt",
      test: /[\\/]node_modules[\\/]@nuxt(?:js)?[\\/]/,
    },
    {
      name: "ui",
      test: /[\\/](?:node_modules[\\/]@tagjs[\\/]ui[\\/]|node_modules[\\/](?:reka-ui[\\/]|@iconify[\\/]|@floating-ui[\\/]|@internationalized[\\/]))/,
    },
    {
      name: "vendor",
      test: /[\\/]node_modules[\\/]/,
    },
  ];
}
