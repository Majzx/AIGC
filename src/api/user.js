import request from '@/utils/request'

export const smsCode = (email) => {
    return request.post('/api/v1/auth/send/sms-code/email', {
        email
    })
}

export const Login = (email, smscode) => {
    return request.post('/api/v1/auth/login', {
        email,
        smscode
    })
}

export const Logout = () => {
    return request.post('/api/v1/auth/logout', {
    })
}

export const getInfo = () => {
    return request.get('/api/v1/user/info', {
    })
}

export const ChangeInfo = (arr) => {
    if (arr[0] == '') {
        return request.post('/api/v1/user/info', {
            name: null,
            head_img_base64: arr[1]
        })
    } else {
        return request.post('/api/v1/user/info', {
            name: arr[0],
            head_img_base64: arr[1]
        })
    }

}

export const coinsCheck = () => {
    return request.post('/api/v1/task/check-in', {
    })
}

export const History = (type, number) => {
    return request.get(`/api/v1/aigc/history?type=${type}&page=${number}`)
}

export const DeleteHistory = (arr) => {
    return request.post('/api/v1/aigc/history/draw/delete', {
        sids: arr
    })
}

export const IsChecked = () => {
    return request.get('/api/v1/task/checked-in-already', {
    })
}

export const coinDetail = () => {
    return request.get('/api/v1/coin/detail', {
    })
}