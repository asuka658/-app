<script setup>
import { ref } from 'vue'
import { updateNickname, updatePassword } from '../../api/index.js'
import { getUser, setAuth, getToken, clearAuth } from '../../utils/auth.js'

const nickname = ref(getUser()?.nickname || '')
const savingNickname = ref(false)

const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const savingPassword = ref(false)

// 修改昵称
async function saveNickname() {
    const name = nickname.value.trim()
    if (!name) {
        uni.showToast({ title: '请填写昵称', icon: 'none' })
        return
    }
    savingNickname.value = true
    try {
        const res = await updateNickname(name)
        const user = res?.data?.user
        if (user) {
            // 更新本地缓存的用户信息(个人中心头像/昵称即时刷新)
            setAuth(getToken(), { ...(getUser() || {}), ...user })
            uni.showToast({ title: '昵称已更新', icon: 'success' })
        }
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        savingNickname.value = false
    }
}

// 清空缓存
function clearCache() {
    uni.showModal({
        title: '清空缓存',
        content: '将清空本地缓存并退出登录，确定吗？',
        success: (res) => {
            if (res.confirm) {
                clearAuth()
                uni.clearStorageSync()
                uni.reLaunch({ url: '/pages/index/index' })
            }
        }
    })
}

// 修改密码
async function savePassword() {
    if (!oldPassword.value) {
        uni.showToast({ title: '请输入旧密码', icon: 'none' })
        return
    }
    if (!newPassword.value || newPassword.value.length < 6) {
        uni.showToast({ title: '新密码至少 6 位', icon: 'none' })
        return
    }
    if (newPassword.value !== confirmPassword.value) {
        uni.showToast({ title: '两次输入的新密码不一致', icon: 'none' })
        return
    }
    savingPassword.value = true
    try {
        await updatePassword(oldPassword.value, newPassword.value)
        uni.showToast({ title: '密码已修改', icon: 'success' })
        oldPassword.value = ''
        newPassword.value = ''
        confirmPassword.value = ''
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        savingPassword.value = false
    }
}
</script>

<template>
    <view class="page">
        <!-- 修改昵称 -->
        <view class="card">
            <text class="card-title">修改昵称</text>
            <input v-model="nickname" class="input" placeholder="输入新昵称" :maxlength="20" />
            <button class="btn" :disabled="savingNickname" @click="saveNickname">
                {{ savingNickname ? '保存中...' : '保存昵称' }}
            </button>
        </view>

        <!-- 修改密码 -->
        <view class="card">
            <text class="card-title">修改密码</text>
            <input v-model="oldPassword" class="input" type="password" placeholder="旧密码" />
            <input v-model="newPassword" class="input" type="password" placeholder="新密码（至少 6 位）" />
            <input v-model="confirmPassword" class="input" type="password" placeholder="再次输入新密码" />
            <button class="btn" :disabled="savingPassword" @click="savePassword">
                {{ savingPassword ? '保存中...' : '修改密码' }}
            </button>
        </view>

        <!-- 清空缓存 -->
        <view class="card">
            <text class="card-title">清空缓存</text>
            <button class="btn danger" @click="clearCache">清空缓存并退出登录</button>
        </view>
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 24rpx 32rpx;
    background: linear-gradient(180deg, #f6f8ff 0%, #eef3ff 100%);
    box-sizing: border-box;
}

.card {
    background: #ffffff;
    border-radius: 24rpx;
    padding: 28rpx;
    margin-bottom: 24rpx;
    box-shadow: 0 8rpx 20rpx rgba(79, 124, 255, 0.06);
}

.card-title {
    display: block;
    font-size: 30rpx;
    font-weight: 700;
    color: #1f2d3d;
    margin-bottom: 20rpx;
}

.input {
    width: 100%;
    box-sizing: border-box;
    height: 88rpx;
    line-height: 88rpx;
    padding: 0 20rpx;
    border: 2rpx solid #dbe4ff;
    border-radius: 16rpx;
    background: #f9fbff;
    font-size: 28rpx;
    color: #111827;
    margin-bottom: 16rpx;
}

.btn {
    width: 100%;
    border-radius: 999rpx;
    font-size: 28rpx;
    font-weight: 600;
    margin-top: 8rpx;
    background: linear-gradient(135deg, #4f7cff 0%, #6a8dff 100%);
    color: #fff;
}

.btn.danger {
    background: #ff4d4f;
    color: #fff;
}
</style>
