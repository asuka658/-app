<script setup>
import { ref, computed } from 'vue'
import { getUser, clearAuth } from '../../utils/auth.js'
import AppTabbar from '../../components/app-tabbar.vue'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
const user = ref(getUser() || {})
const role = computed(() => user.value.role || 'child')

// 头像首字(昵称第一个字,兜底用「我」)
const initial = computed(() => (user.value.nickname || user.value.username || '我').slice(0, 1))
const roleName = computed(() => (role.value === 'teacher' ? '教师' : '小朋友'))
const accent = computed(() => (role.value === 'child' ? '#ff8c78' : '#4f7cff'))

// 列表栏(按角色)
const menus = computed(() => {
    if (role.value === 'teacher') {
        return [
            { icon: '🎨', label: '我的连环画', url: '/pages/history/my-comics' },
            { icon: '📋', label: '我的方案', url: '/pages/history/my-plans' },
            { icon: '✨', label: '我的生成', url: '/pages/history/my-generations' },
            { icon: '🏫', label: '班级管理', url: '/pages/teacher/class' },
            { icon: '⚙️', label: '设置', url: '/pages/history/settings' },
            { icon: 'ℹ️', label: '关于', url: '/pages/history/about' },
        ]
    }
    return [
        { icon: '📝', label: '我的看图说话', url: '/pages/history/my-stories' },
        { icon: '🚀', label: '我的梦想', url: '/pages/history/my-dreams' },
        { icon: '🏫', label: '我的班级', url: '/pages/child/join-class' },
        { icon: '⚙️', label: '设置', url: '/pages/history/settings' },
        { icon: 'ℹ️', label: '关于', url: '/pages/history/about' },
    ]
})

function go(item) {
    if (item.placeholder) {
        uni.showToast({ title: '敬请期待', icon: 'none' })
        return
    }
    uni.navigateTo({ url: item.url })
}

function logout() {
    uni.showModal({
        title: '退出登录',
        content: '确定要退出吗？',
        success: (res) => {
            if (res.confirm) {
                clearAuth()
                uni.reLaunch({ url: '/pages/index/index' })
            }
        }
    })
}
</script>

<template>
    <view class="page">
        <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />

        <!-- 页面标题 -->
        <view class="page-title">
            <text class="page-title-text">个人中心</text>
        </view>

        <!-- 用户卡片 -->
        <view class="profile" :style="{ background: `linear-gradient(135deg, ${accent} 0%, ${accent}cc 100%)` }">
            <view class="avatar">{{ initial }}</view>
            <view class="profile-info">
                <text class="nickname">{{ user.nickname || '未设置昵称' }}</text>
                <view class="account-row">
                    <text class="role-badge">{{ roleName }}</text>
                    <text class="account">账号：{{ user.username }}</text>
                </view>
            </view>
        </view>

        <!-- 列表栏 -->
        <view class="menu-list">
            <view v-for="(m, i) in menus" :key="i" class="menu-item" @click="go(m)">
                <text class="menu-icon">{{ m.icon }}</text>
                <text class="menu-label">{{ m.label }}</text>
                <text class="menu-arrow">›</text>
            </view>
        </view>

        <!-- 退出登录 -->
        <button class="logout-btn" @click="logout">退出登录</button>

        <AppTabbar current="history" />
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 32rpx;
    padding-bottom: 140rpx;
    background: linear-gradient(180deg, #f6f8ff 0%, #eef3ff 100%);
    box-sizing: border-box;
}

.status-bar {
    width: 100%;
}

.page-title {
    display: flex;
    align-items: center;
    margin: 10rpx 0 20rpx;
}

.page-title-text {
    font-size: 40rpx;
    font-weight: 700;
    color: #1f2d3d;
}

.profile {
    display: flex;
    align-items: center;
    border-radius: 28rpx;
    padding: 40rpx 32rpx;
    margin: 20rpx 0 32rpx;
    box-shadow: 0 12rpx 30rpx rgba(79, 124, 255, 0.20);
}

.avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.95);
    color: #4f7cff;
    font-size: 56rpx;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 28rpx;
    flex-shrink: 0;
}

.profile-info {
    flex: 1;
    overflow: hidden;
}

.nickname {
    display: block;
    font-size: 40rpx;
    font-weight: 700;
    color: #ffffff;
    margin-bottom: 14rpx;
}

.account-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12rpx;
}

.role-badge {
    font-size: 22rpx;
    color: #ffffff;
    background: rgba(255, 255, 255, 0.25);
    padding: 4rpx 16rpx;
    border-radius: 999rpx;
}

.account {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.9);
}

.menu-list {
    background: #ffffff;
    border-radius: 24rpx;
    overflow: hidden;
    box-shadow: 0 8rpx 20rpx rgba(79, 124, 255, 0.06);
}

.menu-item {
    display: flex;
    align-items: center;
    padding: 30rpx 28rpx;
    border-bottom: 2rpx solid #f2f5fb;
}

.menu-item:last-child {
    border-bottom: none;
}

.menu-icon {
    font-size: 40rpx;
    margin-right: 22rpx;
}

.menu-label {
    flex: 1;
    font-size: 30rpx;
    color: #1f2d3d;
    font-weight: 500;
}

.menu-arrow {
    font-size: 40rpx;
    color: #c7d2e5;
}

.logout-btn {
    width: 100%;
    margin-top: 32rpx;
    border-radius: 999rpx;
    font-size: 30rpx;
    font-weight: 600;
    color: #ff4d4f;
    background: #ffffff;
    box-shadow: 0 8rpx 20rpx rgba(79, 124, 255, 0.06);
}
</style>
