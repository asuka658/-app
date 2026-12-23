<script setup>
import { ref } from 'vue'
import { getUser, clearAuth } from '../../utils/auth.js'
import AppTabbar from '../../components/app-tabbar.vue'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
const user = ref(getUser() || {})

const menus = [
    { title: '看图说话', desc: '看图讲故事', icon: '🖍️', url: '/pages/child/gallery' },
    { title: '我的梦想', desc: '看看长大的自己', icon: '🚀', url: '/pages/child/dream' },
    { title: '十万个为什么', desc: '问 AI 问题', icon: '🤖', url: '/pages/child/chat' },
    { title: '我的勋章', desc: '收集奖励', icon: '🏆', url: '/pages/child/badges' },
    { title: '班级作品墙', desc: '看同学作品', icon: '📷', placeholder: true },
    { title: '每日打卡', desc: '养成好习惯', icon: '✅', placeholder: true },
]

function go(m) {
    if (m.placeholder) {
        uni.showToast({ title: '敬请期待', icon: 'none' })
        return
    }
    uni.reLaunch({ url: m.url })
}

function goClass() {
    uni.navigateTo({ url: '/pages/child/join-class' })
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
        <view class="header">
            <view class="header-left">
                <text class="title">你好，{{ user.nickname || '小朋友' }}</text>
                <text class="subtitle">今天想玩点什么呀？</text>
            </view>
            <text class="logout" @click="logout">退出</text>
        </view>

        <view class="class-banner" @click="goClass">
            <text class="class-banner-title">🏫 我的班级</text>
            <text class="class-banner-desc">加入班级，看老师准备的图片 ›</text>
        </view>

        <view class="grid">
            <view v-for="(m, i) in menus" :key="i" class="menu-card" @click="go(m)">
                <text class="menu-icon">{{ m.icon }}</text>
                <text class="menu-title">{{ m.title }}</text>
                <text class="menu-desc">{{ m.desc }}</text>
            </view>
        </view>

        <AppTabbar current="home" />
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 32rpx;
    padding-bottom: 140rpx;
    background: linear-gradient(180deg, #fff7f0 0%, #ffeef0 100%);
    box-sizing: border-box;
}

.status-bar {
    width: 100%;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 8rpx 40rpx;
}

.title {
    display: block;
    font-size: 40rpx;
    font-weight: 700;
    color: #3d2a1f;
    margin-bottom: 12rpx;
}

.subtitle {
    display: block;
    font-size: 26rpx;
    color: #8a6f5f;
}

.logout {
    font-size: 26rpx;
    color: #8a6f5f;
    padding: 8rpx 16rpx;
}

.class-banner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: linear-gradient(135deg, #ff8c78 0%, #ffab98 100%);
    border-radius: 24rpx;
    padding: 28rpx 32rpx;
    margin-bottom: 24rpx;
    box-shadow: 0 10rpx 26rpx rgba(255, 140, 120, 0.18);
}

.class-banner-title {
    font-size: 32rpx;
    font-weight: 700;
    color: #ffffff;
}

.class-banner-desc {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.9);
}

.grid {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
}

.menu-card {
    width: 48%;
    box-sizing: border-box;
    background: #ffffff;
    border-radius: 28rpx;
    padding: 40rpx 24rpx;
    margin-bottom: 24rpx;
    box-shadow: 0 10rpx 26rpx rgba(255, 140, 120, 0.10);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
}

.menu-icon {
    font-size: 88rpx;
    line-height: 1;
    margin-bottom: 18rpx;
}

.menu-title {
    display: block;
    font-size: 32rpx;
    font-weight: 700;
    color: #2a2018;
    margin-bottom: 10rpx;
}

.menu-desc {
    display: block;
    font-size: 24rpx;
    color: #8a6f5f;
}
</style>
