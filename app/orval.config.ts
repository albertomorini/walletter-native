import { defineConfig } from 'orval';

export default defineConfig({
    api: {
        input: 'http://10.0.0.3:12349/openapi.json',
        output: {
            client: 'fetch',   //  client fetch, avoiding Axios which IMO has been replaced by fetch
            target: './src/api/generated.ts',
            override: {
                mutator: { path: './src/api/orvalFetch.ts', name: 'orvalFetch' },
            },
        },
    },
});