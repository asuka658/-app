// api/request.js
// 统一封装网络请求:后端地址只在这里改一次

import { getToken, clearAuth } from '../utils/auth.js';

// 后端服务地址(改成你自己后端跑起来的地址)
export const BASE_URL = 'http://127.0.0.1:3000';

/**
 * 把后端返回的相对图片路径(如 /uploads/xxx.jpg)转成完整地址
 */
export function fullUrl(path) {
    if (!path) return '';
    if (/^https?:\/\//.test(path)) return path;
    return BASE_URL + path;
}

// 登录过期后统一跳回登录页
function goLogin() {
    clearAuth();
    uni.showToast({ title: '登录已过期，请重新登录', icon: 'none' });
    setTimeout(() => {
        uni.reLaunch({ url: '/pages/index/index' });
    }, 600);
}

/**
 * 发起请求,成功时直接返回后端 body(即 { code, data, error, details })
 * @param {string} path - 接口路径,如 '/generate-prompt'
 * @param {object} options - { method, data }
 */
function request(path, { method = 'GET', data = {} } = {}) {
    return new Promise((resolve, reject) => {
        const token = getToken();
        uni.request({
            url: BASE_URL + path,
            method,
            data,
            header: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: 'Bearer ' + token } : {})
            },
            timeout: 300000, // 组图串行生成,最长可能 4 张×约1分钟,给足超时
            success: (res) => {
                if (res.statusCode === 401) {
                    goLogin();
                    reject(res.data);
                    return;
                }
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    resolve(res.data);
                } else {
                    const msg = res.data?.error || '请求失败';
                    uni.showToast({ title: msg, icon: 'none' });
                    reject(res.data);
                }
            },
            fail: (err) => {
                uni.showToast({ title: '网络错误', icon: 'none' });
                reject(err);
            }
        });
    });
}

/**
 * 上传文件(「我的梦想」传照片用),额外字段放 formData
 * @param {string} path - 接口路径,如 '/dream'
 * @param {object} options - { filePath, name, formData }
 */
export function upload(path, { filePath, name = 'file', formData = {} } = {}) {
    return new Promise((resolve, reject) => {
        const token = getToken();
        uni.uploadFile({
            url: BASE_URL + path,
            filePath,
            name,
            formData,
            header: token ? { Authorization: 'Bearer ' + token } : {},
            timeout: 120000,
            success: (res) => {
                let body = res.data;
                try { body = JSON.parse(res.data); } catch (e) { /* 非 JSON 就保留原文 */ }
                if (res.statusCode === 401) {
                    goLogin();
                    reject(body);
                    return;
                }
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    resolve(body);
                } else {
                    uni.showToast({ title: body?.error || '上传失败', icon: 'none' });
                    reject(body);
                }
            },
            fail: (err) => {
                uni.showToast({ title: '网络错误', icon: 'none' });
                reject(err);
            }
        });
    });
}

export default request;
