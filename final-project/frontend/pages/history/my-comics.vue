<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getHistory } from '../../api/index.js'
import { fullUrl } from '../../api/request.js'
import { formatDate } from '../../utils/format.js'

const data = ref(null)
const loading = ref(false)

async function load() {
    loading.value = true
    try {
        const res = await getHistory()
        data.value = res?.data || null
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
    }
}

onShow(load)

function openComic(g) {
    uni.navigateTo({ url: `/pages/teacher/comic-detail?groupId=${encodeURIComponent(g.groupId)}` })
}
</script>

<template>
    <view class="page">
        <view v-if="loading" class="empty">加载中...</view>
        <view v-else-if="data?.imageGroups?.length" class="list">
            <view v-for="g in data.imageGroups" :key="g.groupId" class="card" @click="openComic(g)">
                <image :src="fullUrl(g.frames[0]?.imageUrl)" mode="aspectFill" class="cover" />
                <view class="card-body">
                    <text class="card-title">{{ g.title || '未命名故事' }}</text>
                    <text class="card-meta">共 {{ g.frames?.length || 0 }} 张 · {{ formatDate(g.frames[0]?.createdAt) }}</text>
                </view>
                <text class="arrow">›</text>
            </view>
        </view>
        <view v-else class="empty">还没有生成过连环画</view>
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 24rpx 32rpx;
    background: linear-gradient(180deg, #f6f8ff 0%, #eef3ff 100%);
    box-sizing: border-box;
}

.empty {
    text-align: center;
    color: #9ca3af;
    font-size: 28rpx;
    padding: 120rpx 0;
}

.list {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
}

.card {
    display: flex;
    align-items: center;
    background: #ffffff;
    border-radius: 20rpx;
    padding: 16rpx;
    box-shadow: 0 8rpx 20rpx rgba(79, 124, 255, 0.06);
}

.cover {
    width: 140rpx;
    height: 100rpx;
    border-radius: 14rpx;
    background: #f3f4f6;
    flex-shrink: 0;
}

.card-body {
    flex: 1;
    padding: 0 20rpx;
    overflow: hidden;
}

.card-title {
    display: block;
    font-size: 30rpx;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 8rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.card-meta {
    font-size: 22rpx;
    color: #9ca3af;
}

.arrow {
    font-size: 40rpx;
    color: #c7d2e5;
    padding: 0 12rpx;
}
</style>
