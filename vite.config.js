import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 80, // 指定端口号
    host: '0.0.0.0'
  },
  define:{
    VUE_APP_TITLE: JSON.stringify(process.env.VUE_APP_TITLE),
    VUE_APP_API_URL: JSON.stringify(process.env.VUE_APP_API_URL),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'bootstrap.min.css': path.resolve(__dirname, './node_modules/bootstrap/dist/css/bootstrap.min.css'),
      'bootstrap': path.resolve(__dirname, './node_modules/bootstrap/dist/js/bootstrap.min.js'),
      // 'jquery': path.resolve(__dirname, './node_modules/jquery/dist/jquery.min.js'),
      // 'jquery.nicescroll': path.resolve(__dirname, './node_modules/jquery.nicescroll/jquery.nicescroll.js'),
    }
  }
})

