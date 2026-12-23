<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getGallery } from '../../api/index.js'
import { fullUrl } from '../../api/request.js'
import { formatDate } from '../../utils/format.js'
import AppTabbar from '../../components/app-tabbar.vue'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
const publications = ref([])
const loading = ref(false)
const needJoinClass = ref(false)

async function load() {
    loading.value = true
    try {
        const res = await getGallery()
        publications.value = res?.data?.publications || []
        needJoinClass.value = !!res?.data?.needJoinClass
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
    }
}

function goJoin() {
    uni.navigateTo({ url: '/pages/child/join-class' })
}

// 页面每次显示时刷新(从看图说话页返回也会刷新)
onShow(load)

function open(p) {
    uni.navigateTo({
        url: `/pages/child/story?groupId=${encodeURIComponent(p.groupId)}`
    })
}

</script>

<template>
    <view class="page">
        <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
        <view class="header">
            <text class="title">老师的小故事</text>
            <text class="subtitle">点开一本连环画，看图讲故事吧</text>
        </view>

        <view v-if="loading" class="empty">加载中...</view>
        <view v-else-if="needJoinClass" class="empty">
            <text class="empty-title">先加入班级才能看图哦</text>
            <button class="join-btn" @click="goJoin">去加入班级</button>
        </view>
        <view v-else-if="!publications.length" class="empty">老师还没发布连环画，等一等吧</view>

        <view v-else class="list">
            <view v-for="p in publications" :key="p.groupId" class="card" @click="open(p)">
                <image :src="fullUrl(p.coverUrl)" mode="aspectFill" class="cover" />
                <view class="badge">共 {{ p.frameCount }} 张</view>
                <view class="card-body">
                    <text class="card-title">{{ p.title || '未命名故事' }}</text>
                    <text class="card-time">{{ formatDate(p.createdAt) }}</text>
                </view>
                <text class="arrow">›</text>
            </view>
        </view>

        <AppTabbar current="gallery" />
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
    padding: 20rpx 8rpx 32rpx;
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

.empty-title {
    display: block;
    margin-bottom: 32rpx;
}

.join-btn {
    width: 320rpx;
    border-radius: 999rpx;
    font-size: 28rpx;
    font-weight: 600;
    background: linear-gradient(135deg, #ff8c78 0%, #ffab98 100%);
    color: #fff;
}

.list {
    display: flex;
    flex-direction: column;
    gap: 24rpx;
}

.card {
    position: relative;
    background: #ffffff;
    border-radius: 24rpx;
    overflow: hidden;
    box-shadow: 0 10rpx 26rpx rgba(255, 140, 120, 0.12);
    display: flex;
    align-items: center;
}

.cover {
    width: 220rpx;
    height: 160rpx;
    background: #f3f4f6;
    flex-shrink: 0;
}

.badge {
    position: absolute;
    top: 12rpx;
    left: 12rpx;
    background: rgba(0, 0, 0, 0.45);
    color: #fff;
    font-size: 20rpx;
    padding: 4rpx 14rpx;
    border-radius: 999rpx;
}

.card-body {
    flex: 1;
    padding: 20rpx 16rpx;
    overflow: hidden;
}

.card-title {
    display: block;
    font-size: 30rpx;
    font-weight: 700;
    color: #2a2018;
    margin-bottom: 8rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.card-time {
    font-size: 22rpx;
    color: #b09a8a;
}

.arrow {
    font-size: 40rpx;
    color: #d8c4b6;
    padding: 0 24rpx;
}
</style>
