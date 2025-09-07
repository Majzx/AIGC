import request from '@/utils/request'

export const Options = () => {
    return request.get('/api/v1/aigc/options', {
    })
}

export const Draw = (keyword, lora='Nan', size='1x1', is_high_definition, img_base64) => {
    return request.post('/api/v1/aigc/draw', {
        keyword,
        lora:lora?? 'Nan',
        size,
        is_high_definition,
        img_base64
    })
}
