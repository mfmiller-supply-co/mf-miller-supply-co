import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "apps/web/src"),
            "@studio/contracts": path.resolve(__dirname, "packages/contracts/src/index.ts"),
            "@studio/content": path.resolve(__dirname, "packages/content/src/index.ts"),
            "@studio/commands": path.resolve(__dirname, "packages/commands/src/index.ts"),
            "@studio/search": path.resolve(__dirname, "packages/search/src/index.ts"),
            "@studio/ui": path.resolve(__dirname, "packages/ui/src/index.ts"),
            "@studio/wasm": path.resolve(__dirname, "packages/wasm/src/index.ts"),
            react: path.resolve(__dirname, "apps/web/node_modules/react"),
            "react-dom": path.resolve(__dirname, "apps/web/node_modules/react-dom"),
        },
    },
    test: {
        environment: "jsdom",
        globals: true,
        setupFiles: ["./tests/vitest.setup.ts"],
        include: [
            "packages/**/*.test.{ts,tsx}",
            "apps/web/src/**/*.test.{ts,tsx}",
            "tooling/**/*.test.ts",
        ],
    },
});
