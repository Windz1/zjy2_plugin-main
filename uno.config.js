import { defineConfig, presetUno, presetAttributify, presetIcons } from 'unocss'

export default defineConfig({
    presets: [
        presetUno(),        // 基础预设，提供原子化 CSS
        presetAttributify(), // 属性化模式，可以通过 HTML 属性来应用样式
        presetIcons({       // 图标预设，支持直接在 HTML 中使用图标类
            scale: 1.2,       // 图标的默认大小调整
            warn: true,       // 当使用未知图标时在控制台显示警告
        })
    ],
    // 更多配置选项...
})
