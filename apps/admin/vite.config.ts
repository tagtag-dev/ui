import { defineConfig } from "vite-plus";
import { createAppConfig, loadAppEnv } from "./build";

const root = decodeURIComponent(new URL(".", import.meta.url).pathname);

export default defineConfig((configEnv) => createAppConfig(loadAppEnv(configEnv, root)));
