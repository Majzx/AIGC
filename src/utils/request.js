import axios from "axios";
import { ElMessageBox } from 'element-plus';
//创建axios实例
const instance = axios.create({
    baseURL: import.meta.env.VITE_APP_BASE_URL,
    timeout: 30000,
    headers: {
        'Authorization': 'Bearer ' + localStorage.getItem('token'),
        'content-type': "application/json"
    }
})
//请求拦截
instance.interceptors.request.use((config) => {
    config.headers = config.headers || {}
    if (localStorage.getItem("token")) {
        config.headers['Authorization'] = 'Bearer ' + localStorage.getItem('token')
    }
    return config
}, error => {
    //处理错误请求
    return Promise.reject(error)
})

instance.interceptors.response.use((res) => {
    const status = res.data.status
    if (status !== 200) {
        if (res.config.url == "/api/v1/task/check-in" && res.data.detail.error == "Already checked in today") {
            ElMessageBox.alert('你今天已经领过啦', '提示', {
                confirmButtonText: 'OK',
            })
            localStorage.setItem('isCheck',1)
            return Promise.reject(res)
        }
      
        return Promise.reject(res)
    } else {
     
        return Promise.resolve(res.data)
    }
}, (err) => {
    console.log(err, '错误信息的处理')
    if (err.status == 400) {
        ElMessageBox.alert('验证码错误', '提示', {
            confirmButtonText: 'OK',
        })
    }
    // if (err.status == 401) {
    //     ElMessageBox.alert('token过期', '提示', {
    //         confirmButtonText: 'OK',
    //     })
    // }
    if (err.status == 429) {
        ElMessageBox.alert('请求过于频繁了', '提示', {
            confirmButtonText: 'OK',
        })
    }
    return Promise.reject(err)
})

export default instance