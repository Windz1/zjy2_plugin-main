import {createApp} from 'vue';
import './style.css';
import 'virtual:uno.css';
import App from './App.vue';
import {router} from "@/router/index.js";
import {createPinia} from 'pinia'

const pinia = createPinia()
createApp(App)
    .use(router)
    .use(pinia)
    .mount(
        (() => {
            const app = document.createElement('div');
            document.body.append(app);
            return app;
        })(),
    );
