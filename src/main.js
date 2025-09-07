import 'bootstrap.min.css';
import 'bootstrap';
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';

const pinia = createPinia();
const app = createApp(App)
app.use(ElementPlus)
app.use(pinia);
app.mount('#app')
