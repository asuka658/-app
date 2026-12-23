// utils/auth.js
// 登录态管理:token 和用户信息存在本地缓存

const TOKEN_KEY = 'kids_token';
const USER_KEY = 'kids_user';

// 登录成功后保存 token 和用户信息
export function setAuth(token, user) {
    uni.setStorageSync(TOKEN_KEY, token);
    uni.setStorageSync(USER_KEY, user);
}

export function getToken() {
    return uni.getStorageSync(TOKEN_KEY) || '';
}

export function getUser() {
    return uni.getStorageSync(USER_KEY) || null;
}

// 退出登录 / 清空登录态
export function clearAuth() {
    uni.removeStorageSync(TOKEN_KEY);
    uni.removeStorageSync(USER_KEY);
}

export function isLoggedIn() {
    return !!getToken();
}
