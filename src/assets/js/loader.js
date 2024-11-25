// src/loader.js
import { reactive, ref } from 'vue';

const showLoader = ref(false);

const loader = reactive({
    fadeIn: () => {
        showLoader.value = true;
    },
    fadeOut: () => {
        showLoader.value = false;
    }
});

export { loader, showLoader };