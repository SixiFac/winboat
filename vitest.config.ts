import { defineConfig } from "vitest/config";

export default defineConfig({
    define: {
        "import.meta.env.VITE_APP_VERSION": JSON.stringify("0.9.0"),
    },
    test: {
        include: ["src/**/*.test.ts"],
    },
});
