import { defineConfig } from 'orval';

export default defineConfig({
    api: {
        input: 'http://10.0.0.3:12349/openapi.json',
        output: {
            client: 'fetch',   // ← questo
            target: './src/api/generated.ts',
            override: {
                mutator: { path: './src/api/customFetch.ts', name: 'customFetch' },
            },
        },
    },
});