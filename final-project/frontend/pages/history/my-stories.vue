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
</script>

<template>
    <view class="page">
        <view v-if="loading" class="empty">加载中...</view>
        <view v-else-if="data?.stories?.length" class="list">
            <view v-for="s in data.stories" :key="s._id" class="item">
                <image v-if="s.imageId?.imageUrl" :src="fullUrl(s.imageId.imageUrl)" mode="aspectFill" class="img" />
                <text class="text">{{ s.text }}</text>
                <view class="foot">
                    <text class="time">{{ formatDate(s.createdAt) }}</text>
                    <text v-if="s.score?.total" class="score">{{ s.score.total }} 分</text>
                </view>
            </view>
        </view>
        <view v-else class="empty">还没有看图说话记录</view>
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 24rpx 32rpx;
    background: linear-gradient(180deg, #fff7f0 0%, #ffeef0 100%);
    box-sizing: border-box;
}

.empty {
    text-align: center;
    color: #b09a8a;
    font-size: 28rpx;
    padding: 120rpx 0;
}

.list {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
}

.item {
    background: #ffffff;
    border-radius: 18rpx;
    padding: 24rpx;
    box-shadow: 0 8rpx 20rpx rgba(255, 140, 120, 0.08);
}

.img {
    width: 100%;
    height: 260rpx;
    border-radius: 14rpx;
    background: #f3f4f6;
    margin-bottom: 16rpx;
}

.text {
    display: block;
    font-size: 28rpx;
    color: #1f2937;
    line-height: 1.7;
}

.foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 12rpx;
}

.time {
    font-size: 22rpx;
    color: #b09a8a;
}

.score {
    font-size: 28rpx;
    font-weight: 700;
    color: #ff8c78;
}
</style>
