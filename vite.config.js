import {defineConfig} from 'vite';
import vue from '@vitejs/plugin-vue';
import UnoCSS from 'unocss/vite'
import monkey, {cdn} from 'vite-plugin-monkey';

import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import {ElementPlusResolver} from 'unplugin-vue-components/resolvers'
import path from "node:path";

// https://vitejs.dev/config/
export default defineConfig({
    server: {
        port: 10086,
        host: '0.0.0.0',
        cors: true
    },
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "src"), // 设置@指向src
            "@components": path.resolve(__dirname, "src/components"), // 设置@components指向src/components
        },
    },
    plugins: [
        vue(),
        UnoCSS(),
        AutoImport({
            resolvers: [ElementPlusResolver()],
        }),
        Components({
            resolvers: [ElementPlusResolver()],
        }),
        monkey({
            entry: 'src/main.js',
            userscript: {
                icon: 'https://vitejs.dev/logo.svg',
                namespace: 'npm/vite-plugin-monkey',
                match: ['https://zjy2.icve.com.cn/*'],
            },
            build: {
                externalGlobals: {
                    vue: cdn.jsdelivr('Vue', 'dist/vue.global.prod.js'),
                },
            },
        }),
    ],
    build: {
        minify: 'terser', // 启用 terser 压缩
        terserOptions: {
            compress: {
                drop_console: true, // 移除 console.log
                drop_debugger: true, // 移除 debugger
            },
        },
    },
});
