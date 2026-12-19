export {};

declare module "vite-plus" {
  export function loadEnv(
    mode: string,
    envDir: string | false,
    prefixes?: string | string[],
  ): Record<string, string>;
}
