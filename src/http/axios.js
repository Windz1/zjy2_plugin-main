import axios from 'axios';

function getCookie(name) {
    const cookieStr = document.cookie; // 获取所有 Cookie
    const cookies = cookieStr.split("; "); // 按键值对分割
    for (const cookie of cookies) {
        const [key, value] = cookie.split("="); // 按等号分割键和值
        if (key === name) {
            return value; // 找到对应的键，返回值
        }
    }
    return null; // 没找到返回 null
}

// 创建 axios 实例
const instance = axios.create({
    baseURL: 'https://zjy2.icve.com.cn/prod-api', // API 服务器的基本 URL
    timeout: 9000, // 请求超时时间
    headers: {
        'Content-Type': 'application/json'
    }
});

// 请求拦截器
instance.interceptors.request.use(
    config => {
        const token = getCookie('Token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    error => {
        // 对请求错误做些什么
        return Promise.reject(error);
    }
);

// 添加响应拦截器
instance.interceptors.response.use(
    response => {
        // 任何状态码在 2xx 范围内都会触发此函数
        // 对响应数据进行处理
        return response.data;
    },
    error => {
        // 任何超出 2xx 范围的状态码都会触发此函数
        // 对响应错误进行处理

        // 如果服务器响应了并且包含了响应数据，则返回错误的数据部分
        if (error.response) {
            return Promise.reject(error.response.data);
        } else {
            // 如果没有响应数据，返回整个错误对象
            return Promise.reject(error);
        }
    }
);

// 导出封装好的 axios 实例
export default instance;
