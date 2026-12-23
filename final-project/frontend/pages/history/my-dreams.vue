<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getHistory } from '../../api/index.js'
import { fullUrl } from '../../api/request.js'
import { saveImage } from '../../utils/saveImage.js'

const data = ref(null)
const loading = ref(false)
const savingId = ref('')  // 正在保存的那张图的 id,用于按钮显示「保存中...」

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

async function save(d) {
    if (savingId.value) return  // 防止连点
    savingId.value = d._id
    try {
        await saveImage(d.imageUrl)
        uni.showToast({ title: '已开始下载', icon: 'success' })
    } catch (e) {
        uni.showToast({ title: '保存失败，请重试', icon: 'none' })
    } finally {
        savingId.value = ''
    }
}

onShow(load)
</script>

<template>
    <view class="page">
        <view v-if="loading" class="empty">加载中...</view>
        <view v-else-if="data?.dreams?.length" class="grid">
            <view v-for="d in data.dreams" :key="d._id" class="img-item">
                <image :src="fullUrl(d.imageUrl)" mode="aspectFill" class="img" />
                <text class="dream-text">{{ d.dreamText }}</text>
                <button class="save-btn" :disabled="savingId === d._id" @click="save(d)">
                    {{ savingId === d._id ? '保存中...' : '保存图片' }}
                </button>
            </view>
        </view>
        <view v-else class="empty">还没有生成过梦想照片</view>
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

.grid {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
}

.img-item {
    width: 48%;
    margin-bottom: 20rpx;
}

.img {
    width: 100%;
    height: 300rpx;
    border-radius: 18rpx;
    background: #f3f4f6;
}

.dream-text {
    display: block;
    font-size: 24rpx;
    color: #6b7280;
    margin-top: 8rpx;
    line-height: 1.5;
}

.save-btn {
    margin: 12rpx 0 0;
    padding: 0;
    width: 100%;
    height: 64rpx;
    line-height: 64rpx;
    font-size: 24rpx;
    font-weight: 500;
    color: #ff8c78;
    background: #fff5f2;
    border: 2rpx solid #ffd9cd;
    border-radius: 999rpx;
}

.save-btn[disabled] {
    opacity: 0.6;
}
</style>
