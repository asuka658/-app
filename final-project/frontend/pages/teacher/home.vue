<script setup>
import { ref } from 'vue'
import { getUser, clearAuth } from '../../utils/auth.js'
import AppTabbar from '../../components/app-tabbar.vue'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
const user = ref(getUser() || {})

const menus = [
    { title: '生成组图', desc: 'AI 生成连环画', icon: '🎨', url: '/pages/teacher/create' },
    { title: '教学方案', desc: '生成教学活动方案', icon: '📖', url: '/pages/teacher/generator?type=teaching' },
    { title: '游戏方案', desc: '生成游戏活动方案', icon: '🧩', url: '/pages/teacher/generator?type=game' },
    { title: 'AI 问答', desc: '教学问题随时问', icon: '🤖', url: '/pages/teacher/assistant' },
    { title: '儿歌', desc: '生成朗朗上口儿歌', icon: '🎵', url: '/pages/teacher/generator?type=rhyme' },
    { title: '故事', desc: '生成温暖小故事', icon: '📜', url: '/pages/teacher/generator?type=story' },
    { title: '古诗', desc: '生成儿童古诗', icon: '🏮', url: '/pages/teacher/generator?type=poem' },
    { title: '谜语', desc: '生成幼儿谜语', icon: '❓', url: '/pages/teacher/generator?type=riddle' },
    { title: '期末评语', desc: '给孩子的评语', icon: '✍️', url: '/pages/teacher/generator?type=comment' },
    { title: '历史记录', desc: '查看生成历史', icon: '📋', url: '/pages/history/history' },
]

function go(url) {
    uni.reLaunch({ url })
}

function goClass() {
    uni.navigateTo({ url: '/pages/teacher/class' })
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
                <text class="title">你好，{{ user.nickname || '老师' }}</text>
                <text class="subtitle">今天想帮小朋友准备什么内容？</text>
            </view>
            <text class="logout" @click="logout">退出</text>
        </view>

        <view class="class-banner" @click="goClass">
            <text class="class-banner-title">🏫 班级管理</text>
            <text class="class-banner-desc">管理班级和小朋友 ›</text>
        </view>

        <view class="grid">
            <view v-for="(m, i) in menus" :key="i" class="menu-card" @click="go(m.url)">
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
    background: linear-gradient(180deg, #f6f8ff 0%, #eef3ff 100%);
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
    color: #1f2d3d;
    margin-bottom: 12rpx;
}

.subtitle {
    display: block;
    font-size: 26rpx;
    color: #6b7280;
}

.logout {
    font-size: 26rpx;
    color: #6b7280;
    padding: 8rpx 16rpx;
}

.class-banner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: linear-gradient(135deg, #4f7cff 0%, #6a8dff 100%);
    border-radius: 24rpx;
    padding: 28rpx 32rpx;
    margin-bottom: 24rpx;
    box-shadow: 0 10rpx 26rpx rgba(79, 124, 255, 0.18);
}

.class-banner-title {
    font-size: 32rpx;
    font-weight: 700;
    color: #ffffff;
}

.class-banner-desc {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.85);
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
    border-radius: 24rpx;
    padding: 36rpx 28rpx;
    margin-bottom: 24rpx;
    box-shadow: 0 10rpx 26rpx rgba(79, 124, 255, 0.08);
}

.menu-icon {
    display: block;
    font-size: 60rpx;
    margin-bottom: 16rpx;
}

.menu-title {
    display: block;
    font-size: 32rpx;
    font-weight: 700;
    color: #111827;
    margin-bottom: 8rpx;
}

.menu-desc {
    display: block;
    font-size: 24rpx;
    color: #6b7280;
    line-height: 1.5;
}
</style>
