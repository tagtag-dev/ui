import { fileURLToPath } from "node:url";
import { defineConfig } from "vite-plus";
import { createAppConfig, loadAppEnv } from "./build";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig((configEnv) => createAppConfig(loadAppEnv(configEnv, root)));
