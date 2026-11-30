import { createApp } from 'vue';
import { installBrowserControls } from '@jobs-vue/shell/controls';
import App from './App.vue';
import './styles.css';

const app = createApp(App);
installBrowserControls(app);
app.mount('#app');
