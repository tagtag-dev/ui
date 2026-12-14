import { defineConfig } from "vite-plus";
import { libPack } from "../../tooling/pack";

export default defineConfig({
  pack: libPack(),
});
