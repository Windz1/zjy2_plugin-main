import CryptoJS from "crypto-js";

// 加密函数
function encryptData(t, data) {
    // Step 1: 使用 t 生成 MD5 并截取前 16 字符
    const r = CryptoJS.MD5(t).toString(CryptoJS.enc.Hex).substring(0, 16);
    console.log("生成的加密密钥:", r);

    // Step 2: 将数据转换为 JSON 字符串并加密
    const encrypted = CryptoJS.AES.encrypt(
        CryptoJS.enc.Utf8.parse(JSON.stringify(data)), // 数据
        CryptoJS.enc.Utf8.parse(r), // 密钥
        {
            mode: CryptoJS.mode.ECB, // ECB 模式
            padding: CryptoJS.pad.Pkcs7 // PKCS7 填充
        }
    ).toString();

    return encrypted;
}


// 解密函数
function decryptData(t, encryptedData) {
    // 解码加密数据（如果需要）
    const decodedEncryptedData = decodeURIComponent(encryptedData);

    // 生成密钥
    const r = CryptoJS.MD5(t).toString(CryptoJS.enc.Hex).substring(0, 16);
    console.log("生成的解密密钥:", r);

    // 尝试解密
    try {
        const decrypted = CryptoJS.AES.decrypt(
            decodedEncryptedData,
            CryptoJS.enc.Utf8.parse(r),
            {
                mode: CryptoJS.mode.ECB,
                padding: CryptoJS.pad.Pkcs7
            }
        );
        const originalData = decrypted.toString(CryptoJS.enc.Utf8);
        return JSON.parse(originalData); // 转换回原始对象
    } catch (error) {
        console.error("解密失败:", error);
        return null;
    }
}


const encryptedData = "wmxK0pvplO3ZJggn9CqHNmctsMQ2F4rCrwTrueOxkiIT20C7AgKzCf7%2Ff18ksKHYqakhAuSqpdYnwJGMR78c2Z%2FHmMIOPJE2bBi3oUIgV7UrIa3qK7EqAxST%2B0O2%2FKMVpnnXt%2BbyKCBNWq7bqRHrtCaMFcDssGG0WCyuNMnqSkNEsvlAF1JLtZ%2FG1chURL3xHlv%2BFAEuPkFvh3BvHksqGs3wUplCQYU03rRfPLvLQNCq4fqDdEWSgIdF5r6DaUgRnpv8eUYTlhc9WpSWsQezOpYe6a2NVLtlLW%2Bg7ZpN%2BB8T8BwM2b6J9LpMHVMBXnwf";
const md5Key16 = "eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyX2lkIjoiYmY5ODIxYmFmNzRhNGNkNjg3MzNjZDU2NzgzOWU0ZjkiLCJ1c2VyX2tleSI6IjhjMWM0ZWQwLWIzZTYtNGNlNi05YzYxLTRiMTRiNjFiNWEwNiIsInVzZXJuYW1lIjoiaHprajIwMjMwMjgxMDkifQ.5pyn0UhV65AOYGkpq9l7kx90pG_zKVserDlzzGBx_LabZprImjPdNkMHO5KKyDAjMGvrBCYWUkUkerE_BSc3Dw";

// 测试
try {
    const decodedEncryptedData = decodeURIComponent(encryptedData);
    const decryptedResult = decryptData(md5Key16, decodedEncryptedData);
    console.log("解密结果:", decryptedResult);
} catch (error) {
    console.error("运行错误:", error);
}
