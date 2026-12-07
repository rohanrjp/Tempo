import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const { VITE_DATA_MODE = "mock" } = loadEnv(mode, ".", "VITE_");
  if (VITE_DATA_MODE !== "mock" && VITE_DATA_MODE !== "api") {
    throw new Error('VITE_DATA_MODE must be "mock" or "api".');
  }
  return {};
});
