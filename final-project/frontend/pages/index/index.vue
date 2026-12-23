<script setup>
import { ref, computed } from 'vue'
import { login as apiLogin, register as apiRegister } from '../../api/index.js'
import { setAuth } from '../../utils/auth.js'

// mode: 'login' 登录 | 'register' 注册
const mode = ref('login')
const role = ref('teacher')
const username = ref('')
const password = ref('')
const nickname = ref('')
const loading = ref(false)

const isRegister = computed(() => mode.value === 'register')

const canSubmit = computed(() => {
    if (!username.value.trim() || password.value.length < 6) return false
    if (isRegister.value && !nickname.value.trim()) return false
    return true
})

// 登录成功后按角色跳转到对应首页
function goHome(user) {
    const home = user?.role === 'teacher' ? '/pages/teacher/home' : '/pages/child/home'
    uni.reLaunch({ url: home })
}

async function submit() {
    if (!canSubmit.value) {
        if (password.value.length < 6) {
            uni.showToast({ title: '密码至少 6 位', icon: 'none' })
        } else {
            uni.showToast({ title: '请填写完整信息', icon: 'none' })
        }
        return
    }

    loading.value = true
    try {
        const res = isRegister.value
            ? await apiRegister(username.value.trim(), password.value, role.value, nickname.value.trim())
            : await apiLogin(username.value.trim(), password.value)

        if (res?.code === 1 && res.data?.token) {
            setAuth(res.data.token, res.data.user)
            uni.showToast({ title: isRegister.value ? '注册成功' : '登录成功', icon: 'success' })
            setTimeout(() => goHome(res.data.user), 500)
        } else {
            uni.showToast({ title: res?.error || '操作失败', icon: 'none' })
        }
    } catch (e) {
        // request.js 内部已弹 toast,这里不重复弹
    } finally {
        loading.value = false
    }
}

function setMode(m) {
    mode.value = m
    if (m === 'register') {
        nickname.value = ''
    }
}
</script>

<template>
    <view class="page">
        <!-- 头部 -->
        <view class="header">
            <text class="title">幼儿园教师 AI 助手</text>
            <text class="subtitle">教师设计教案 · 生成组图 · 小朋友看图说话</text>
        </view>

        <view class="card">
            <!-- 登录 / 注册切换 -->
            <view class="mode-tabs">
                <view
                    class="mode-tab"
                    :class="{ active: mode === 'login' }"
                    @click="setMode('login')"
                >登录</view>
                <view
                    class="mode-tab"
                    :class="{ active: mode === 'register' }"
                    @click="setMode('register')"
                >注册</view>
            </view>

            <!-- 注册时的角色选择 -->
            <view v-if="isRegister" class="role-group">
                <text class="label">我是</text>
                <view class="role-tabs">
                    <view
                        class="role-tab"
                        :class="{ active: role === 'teacher' }"
                        @click="role = 'teacher'"
                    >教师</view>
                    <view
                        class="role-tab"
                        :class="{ active: role === 'child' }"
                        @click="role = 'child'"
                    >小朋友</view>
                </view>
            </view>

            <!-- 昵称(仅注册) -->
            <view v-if="isRegister" class="field">
                <text class="label">昵称</text>
                <input
                    v-model="nickname"
                    class="input"
                    placeholder="给自己起个名字"
                />
            </view>

            <!-- 账号 -->
            <view class="field">
                <text class="label">账号</text>
                <input
                    v-model="username"
                    class="input"
                    placeholder="请输入账号"
                />
            </view>

            <!-- 密码 -->
            <view class="field">
                <text class="label">密码</text>
                <input
                    v-model="password"
                    class="input"
                    password
                    placeholder="至少 6 位"
                />
            </view>

            <button
                class="btn btn-primary"
                :disabled="!canSubmit || loading"
                @click="submit"
            >
                {{ loading ? '请稍候...' : (isRegister ? '注册并进入' : '登录') }}
            </button>

            <text v-if="isRegister" class="hint">注册后即可进入对应角色首页</text>
        </view>
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 48rpx 32rpx;
    background: linear-gradient(180deg, #f6f8ff 0%, #eef3ff 100%);
    box-sizing: border-box;
}

.header {
    padding: 40rpx 8rpx 48rpx;
    text-align: center;
}

.title {
    display: block;
    font-size: 44rpx;
    font-weight: 700;
    color: #1f2d3d;
    margin-bottom: 16rpx;
}

.subtitle {
    display: block;
    font-size: 26rpx;
    color: #6b7280;
}

.card {
    background: #ffffff;
    border-radius: 28rpx;
    padding: 36rpx 32rpx;
    box-shadow: 0 12rpx 30rpx rgba(79, 124, 255, 0.08);
}

.mode-tabs {
    display: flex;
    background: #eef3ff;
    border-radius: 999rpx;
    padding: 6rpx;
    margin-bottom: 32rpx;
}

.mode-tab {
    flex: 1;
    text-align: center;
    padding: 16rpx 0;
    border-radius: 999rpx;
    font-size: 28rpx;
    color: #6b7280;
}

.mode-tab.active {
    background: #ffffff;
    color: #4f7cff;
    font-weight: 600;
    box-shadow: 0 4rpx 12rpx rgba(31, 45, 61, 0.08);
}

.role-group {
    margin-bottom: 24rpx;
}

.role-tabs {
    display: flex;
    gap: 20rpx;
}

.role-tab {
    flex: 1;
    text-align: center;
    padding: 20rpx 0;
    border-radius: 18rpx;
    background: #f9fbff;
    border: 2rpx solid #e6ecff;
    font-size: 28rpx;
    color: #6b7280;
}

.role-tab.active {
    border-color: #4f7cff;
    background: #eef3ff;
    color: #4f7cff;
    font-weight: 600;
}

.field {
    margin-bottom: 28rpx;
}

.label {
    display: block;
    font-size: 26rpx;
    font-weight: 600;
    color: #374151;
    margin-bottom: 12rpx;
}

.input {
    width: 100%;
    box-sizing: border-box;
    height: 92rpx;
    line-height: 92rpx;
    padding: 0 24rpx;
    border: 2rpx solid #dbe4ff;
    border-radius: 18rpx;
    background: #f9fbff;
    font-size: 28rpx;
    color: #111827;
    cursor: text;
}

.btn {
    width: 100%;
    border-radius: 999rpx;
    font-size: 30rpx;
    font-weight: 600;
    margin-top: 8rpx;
}

.btn-primary {
    background: linear-gradient(135deg, #4f7cff 0%, #6a8dff 100%);
    color: #fff;
}

.hint {
    display: block;
    text-align: center;
    font-size: 24rpx;
    color: #9ca3af;
    margin-top: 24rpx;
}
</style>
