<script setup>
import { ref, computed } from 'vue'
import { getBadges } from '../../api/index.js'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
const badges = ref([])
const loading = ref(false)

const earnedCount = computed(() => badges.value.filter((b) => b.earned).length)

async function load() {
    loading.value = true
    try {
        const res = await getBadges()
        badges.value = res?.data?.badges || []
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
    }
}

load()

function goBack() {
    uni.reLaunch({ url: '/pages/child/home' })
}
</script>

<template>
    <view class="page">
        <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
        <view class="nav-bar">
            <text class="back" @click="goBack">‹ 返回</text>
        </view>
        <view class="header">
            <text class="title">🏆 我的勋章</text>
            <text class="subtitle">完成任务就能收集勋章哦</text>
        </view>

        <view v-if="loading" class="empty">加载中...</view>
        <view v-else class="content">
            <view class="summary">
                <text class="summary-text">已获得 <text class="summary-num">{{ earnedCount }}</text> / {{ badges.length }} 枚</text>
            </view>

            <view class="grid">
                <view v-for="b in badges" :key="b.key" class="badge" :class="{ earned: b.earned }">
                    <text class="badge-icon">{{ b.icon }}</text>
                    <text class="badge-name">{{ b.name }}</text>
                    <text class="badge-desc">{{ b.desc }}</text>
                    <text class="badge-progress">{{ b.earned ? '已获得 ✓' : b.current + ' / ' + b.goal }}</text>
                </view>
            </view>
        </view>
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 32rpx;
    padding-bottom: 40rpx;
    background: linear-gradient(180deg, #fff7f0 0%, #ffeef0 100%);
    box-sizing: border-box;
}

.status-bar {
    width: 100%;
}

.nav-bar {
    padding: 8rpx 0 4rpx;
}

.back {
    font-size: 28rpx;
    color: #ff8c78;
    padding: 8rpx 0;
}

.header {
    padding: 20rpx 8rpx 28rpx;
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

.empty {
    text-align: center;
    color: #b09a8a;
    font-size: 28rpx;
    padding: 120rpx 0;
}

.summary {
    background: #ffffff;
    border-radius: 20rpx;
    padding: 24rpx 28rpx;
    margin-bottom: 24rpx;
    box-shadow: 0 8rpx 20rpx rgba(255, 140, 120, 0.08);
}

.summary-text {
    font-size: 28rpx;
    color: #4b362a;
}

.summary-num {
    font-size: 36rpx;
    font-weight: 800;
    color: #ff8c78;
    margin: 0 4rpx;
}

.grid {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
}

.badge {
    width: 48%;
    box-sizing: border-box;
    background: #ffffff;
    border-radius: 24rpx;
    padding: 32rpx 20rpx;
    margin-bottom: 20rpx;
    box-shadow: 0 8rpx 20rpx rgba(255, 140, 120, 0.08);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
}

.badge-icon {
    font-size: 80rpx;
    line-height: 1;
    margin-bottom: 14rpx;
    filter: grayscale(1) opacity(0.4);
}

.badge.earned .badge-icon {
    filter: none;
}

.badge-name {
    font-size: 30rpx;
    font-weight: 700;
    color: #2a2018;
    margin-bottom: 8rpx;
}

.badge.earned .badge-name {
    color: #ff8c78;
}

.badge-desc {
    font-size: 22rpx;
    color: #8a6f5f;
    line-height: 1.5;
    margin-bottom: 12rpx;
}

.badge-progress {
    font-size: 22rpx;
    color: #b09a8a;
}

.badge.earned .badge-progress {
    color: #ff8c78;
    font-weight: 600;
}
</style>
