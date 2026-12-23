<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getStudentWorks } from '../../api/index.js'
import { fullUrl } from '../../api/request.js'
import { formatDate } from '../../utils/format.js'

const student = ref({ nickname: '' })
const stories = ref([])
const dreams = ref([])
const loading = ref(false)

onLoad((opt) => {
    student.value = { id: opt.studentId, nickname: decodeURIComponent(opt.nickname || '') }
    load(opt.studentId)
})

async function load(studentId) {
    loading.value = true
    try {
        const res = await getStudentWorks(studentId)
        stories.value = res?.data?.stories || []
        dreams.value = res?.data?.dreams || []
        if (res?.data?.student) student.value = res.data.student
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
    }
}

</script>

<template>
    <view class="page">
        <view class="header">
            <text class="title">{{ student.nickname || student.username || '小朋友' }} 的作品</text>
        </view>

        <view v-if="loading" class="empty">加载中...</view>

        <view v-else>
            <view class="section">
                <text class="section-title">看图说话（{{ stories.length }}）</text>
                <view v-if="stories.length" class="list">
                    <view v-for="s in stories" :key="s._id" class="story-item">
                        <image v-if="s.imageId?.imageUrl" :src="fullUrl(s.imageId.imageUrl)" mode="aspectFill" class="story-img" />
                        <text class="story-text">{{ s.text }}</text>
                        <view class="story-foot">
                            <text class="story-time">{{ formatDate(s.createdAt) }}</text>
                            <text v-if="s.score?.total" class="story-score">{{ s.score.total }} 分</text>
                        </view>
                    </view>
                </view>
                <view v-else class="empty">还没有看图说话记录</view>
            </view>

            <view class="section">
                <text class="section-title">我的梦想（{{ dreams.length }}）</text>
                <view v-if="dreams.length" class="grid">
                    <view v-for="d in dreams" :key="d._id" class="img-item">
                        <image :src="fullUrl(d.imageUrl)" mode="aspectFill" class="img" />
                        <text class="dream-text">{{ d.dreamText }}</text>
                    </view>
                </view>
                <view v-else class="empty">还没有梦想照片</view>
            </view>
        </view>
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 32rpx;
    box-sizing: border-box;
    background: linear-gradient(180deg, #f6f8ff 0%, #eef3ff 100%);
}

.header {
    padding: 20rpx 8rpx 28rpx;
}

.title {
    display: block;
    font-size: 38rpx;
    font-weight: 700;
    color: #1f2d3d;
}

.section {
    margin-bottom: 32rpx;
}

.section-title {
    display: block;
    font-size: 30rpx;
    font-weight: 700;
    color: #374151;
    margin-bottom: 16rpx;
}

.empty {
    text-align: center;
    color: #9ca3af;
    font-size: 26rpx;
    padding: 60rpx 0;
    background: #ffffff;
    border-radius: 20rpx;
}

.list {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
}

.story-item {
    background: #ffffff;
    border-radius: 18rpx;
    padding: 24rpx;
    box-shadow: 0 8rpx 20rpx rgba(79, 124, 255, 0.06);
}

.story-img {
    width: 100%;
    height: 260rpx;
    border-radius: 14rpx;
    background: #f3f4f6;
    margin-bottom: 16rpx;
}

.story-text {
    display: block;
    font-size: 28rpx;
    color: #1f2937;
    line-height: 1.7;
}

.story-foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 12rpx;
}

.story-time {
    font-size: 22rpx;
    color: #9ca3af;
}

.story-score {
    font-size: 28rpx;
    font-weight: 700;
    color: #4f7cff;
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
</style>
