import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', {
    state: () => ({
        isVip: false,
        update: false,
        workType:localStorage.getItem('WorkType')||'aigcDraw',
        place:'',
        coins:null
    }),
    actions: {
        changeVip(t){
            this.isVip=t
        },
        showLoginModal () {
            this.isLoginModalVisible = true;
        },
        hideLoginModal () {
            this.isLoginModalVisible = false;
        },
        setWorkType (type) {
            this.workType = type;
            localStorage.setItem("WorkType", type); // 持久化状态
        },
        changeUpdateTrue () {
            this.update = true;
        },
        changeUpdateFalse () {
            this.update = false;
        },
        changePlace(p){
            this.place=p
        },
        changeCoins(n){
            this.coins=n
        }
    },
    getters: {
        isModalVisible: (state) => state.isLoginModalVisible,
    },
});
