import axios from "@/http/axios.js";
import {ElMessage} from "element-plus";
import {useStuInfo} from "@/store/studentInfo/index.js";

export const login = () => {
    if (!localStorage.getItem('AccessToken')) {
        axios.get('/auth/passLogin?', {
            params: {
                token: localStorage.getItem('token')
            }
        }).then(res => {
            localStorage.setItem('AccessToken', res.data.access_token)
            ElMessage({
                type: "success",
                message: "登陆成功"
            })
            console.log(res)
        }).catch(() => {
            ElMessage({
                type: "error",
                message: "请重新登陆职教云"
            })
        })
    } else {
        ElMessage({
            type: "success",
            message: "登陆成功"
        })
    }
}


export const getInfo = () => {
    const stuInfoStore = useStuInfo()
    axios.get('/system/user/getInfo').then(res => {
        console.log(res)
        stuInfoStore.setStuInfo(res.user)
    })
}
