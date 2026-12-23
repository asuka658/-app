<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { generatePrompt as apiPrompt, generateImage as apiImage, getHistory } from '../../api/index.js'
import { fullUrl } from '../../api/request.js'
import { formatDate } from '../../utils/format.js'
import AppTabbar from '../../components/app-tabbar.vue'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
const step = ref('form')   // 'form' 初始生成页 | 'result' 结果页(文案+图片)
const topic = ref('')
const story = ref(null)    // { title, character, frames:[{prompt,caption}] }
const images = ref([])     // 生成结果 [{id, imageUrl, caption, frameIndex}]
const loading = ref(false)
const historyGroups = ref([])  // 历史组图作品

async function loadHistory() {
    try {
        const res = await getHistory()
        const groups = res?.data?.imageGroups || []
        historyGroups.value = groups.slice(0, 5)   // 只展示最近 5 部作品
    } catch (e) {
        // request.js 已弹 toast
    }
}

onShow(loadHistory)

async function doGenerateStory() {
    if (!topic.value.trim()) {
        uni.showToast({ title: '请先输入故事主题', icon: 'none' })
        return
    }
    loading.value = true
    images.value = []
    try {
        const res = await apiPrompt(topic.value.trim())
        story.value = res?.data || null
        if (!story.value || !story.value.frames?.length) {
            uni.showToast({ title: '故事生成失败，请重试', icon: 'none' })
        } else {
            uni.showToast({ title: '故事生成成功', icon: 'success' })
            step.value = 'result'   // 文案生成后切到结果页
        }
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
    }
}

async function doGenerateImage() {
    if (!story.value || !story.value.frames?.length) {
        uni.showToast({ title: '请先生成故事', icon: 'none' })
        return
    }
    loading.value = true
    images.value = []
    try {
        const res = await apiImage(story.value.title, story.value.character, story.value.frames)
        images.value = res?.data?.images || []
        if (!images.value.length) {
            uni.showToast({ title: '未获取到图片', icon: 'none' })
        } else {
            uni.showToast({ title: '连环画生成成功', icon: 'success' })
        }
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
    }
}

function goBack() {
    step.value = 'form'
    story.value = null
    images.value = []
    loadHistory()   // 刚生成的作品可能已入库,刷新历史
}

function openHistory(g) {
    uni.navigateTo({ url: `/pages/teacher/comic-detail?groupId=${encodeURIComponent(g.groupId)}` })
}
</script>

<template>
    <view class="page">
        <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />

        <!-- 初始生成页 -->
        <view v-if="step === 'form'">
            <view class="header">
                <text class="title">🎨 生成连环画</text>
                <text class="subtitle">输入主题 → AI 编故事 → 生成 4 幕连环画</text>
            </view>

            <view class="card">
                <text class="label">故事主题</text>
                <textarea
                    v-model="topic"
                    class="textarea"
                    placeholder="例如：小兔子上学记"
                />
                <button
                    class="btn btn-primary"
                    :disabled="loading || !topic.trim()"
                    @click="doGenerateStory"
                >
                    {{ loading ? '生成中...' : '生成故事' }}
                </button>
            </view>

            <!-- 历史作品 -->
            <view class="history-section">
                <text class="history-title">📚 历史作品</text>
                <view v-if="!historyGroups.length" class="history-empty">还没有生成过连环画</view>
                <view v-else class="history-list">
                    <view v-for="g in historyGroups" :key="g.groupId" class="history-card" @click="openHistory(g)">
                        <image :src="fullUrl(g.frames[0]?.imageUrl)" mode="aspectFill" class="history-cover" />
                        <view class="history-body">
                            <text class="history-name">{{ g.title || '未命名故事' }}</text>
                            <text class="history-meta">共 {{ g.frames?.length || 0 }} 张 · {{ formatDate(g.frames[0]?.createdAt) }}</text>
                        </view>
                        <text class="history-arrow">›</text>
                    </view>
                </view>
            </view>

            <AppTabbar current="create" />
        </view>

        <!-- 结果页:文案 + 图片 -->
        <view v-else class="result">
            <view class="result-topbar" :style="{ top: statusBarHeight + 'px' }">
                <text class="back-btn" @click="goBack">‹ 返回</text>
                <text class="result-title">连环画</text>
                <text class="back-placeholder"></text>
            </view>

            <!-- 文案(可编辑) -->
            <view class="card">
                <view v-if="story.title" class="story-title">{{ story.title }}</view>
                <text class="label">主角设定（贯穿全篇）</text>
                <textarea v-model="story.character" class="textarea character-input" />
                <text class="label">分镜（可逐帧修改）</text>
                <view v-for="(f, i) in story.frames" :key="i" class="frame-item">
                    <text class="frame-index">第 {{ i + 1 }} 幕</text>
                    <text class="frame-label">画面描述</text>
                    <textarea v-model="story.frames[i].prompt" class="textarea frame-input" />
                    <text class="frame-label">旁白</text>
                    <input v-model="story.frames[i].caption" class="input" placeholder="这一幕的旁白" />
                </view>
                <button
                    class="btn btn-primary"
                    :disabled="loading"
                    @click="doGenerateImage"
                >
                    {{ loading ? `生成中（约 ${story.frames.length * 30} 秒）...` : '生成连环画' }}
                </button>
            </view>

            <!-- 图片(连环画,轮播) -->
            <view v-if="images.length" class="comic-wrap">
                <text class="comic-title">我的连环画</text>
                <swiper class="comic-swiper" :indicator-dots="true" :circular="true">
                    <swiper-item v-for="img in images" :key="img.id" class="comic-swiper-item">
                        <view class="comic-frame">
                            <image :src="fullUrl(img.imageUrl)" mode="aspectFill" class="comic-img" />
                            <view class="caption-box">
                                <text class="caption-index">第 {{ img.frameIndex }} 幕</text>
                                <text v-if="img.caption" class="comic-caption">{{ img.caption }}</text>
                            </view>
                        </view>
                    </swiper-item>
                </swiper>
            </view>
        </view>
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
    padding: 20rpx 8rpx 32rpx;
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
    line-height: 1.6;
}

.card {
    background: #ffffff;
    border-radius: 28rpx;
    padding: 28rpx;
    box-shadow: 0 12rpx 30rpx rgba(79, 124, 255, 0.08);
}

.label {
    display: block;
    font-size: 28rpx;
    font-weight: 600;
    color: #374151;
    margin: 20rpx 0 14rpx;
}

.textarea {
    width: 100%;
    min-height: 160rpx;
    box-sizing: border-box;
    padding: 20rpx;
    border: 2rpx solid #dbe4ff;
    border-radius: 18rpx;
    background: #f9fbff;
    font-size: 28rpx;
    color: #111827;
}

.input {
    width: 100%;
    box-sizing: border-box;
    height: 84rpx;
    line-height: 84rpx;
    padding: 0 20rpx;
    border: 2rpx solid #dbe4ff;
    border-radius: 18rpx;
    background: #f9fbff;
    font-size: 28rpx;
    color: #111827;
}

.story-title {
    font-size: 36rpx;
    font-weight: 800;
    color: #4f7cff;
    text-align: center;
    margin: 8rpx 0 16rpx;
}

.character-input {
    min-height: 120rpx;
}

.frame-item {
    background: #f9fbff;
    border-radius: 18rpx;
    padding: 20rpx;
    margin-bottom: 20rpx;
}

.frame-index {
    display: block;
    font-size: 26rpx;
    font-weight: 700;
    color: #4f7cff;
    margin-bottom: 8rpx;
}

.frame-label {
    display: block;
    font-size: 24rpx;
    color: #9ca3af;
    margin: 8rpx 0 6rpx;
}

.frame-input {
    min-height: 120rpx;
}

.btn {
    width: 100%;
    border-radius: 999rpx;
    font-size: 30rpx;
    font-weight: 600;
    margin-top: 12rpx;
}

.btn-primary {
    background: linear-gradient(135deg, #4f7cff 0%, #6a8dff 100%);
    color: #fff;
}

/* 历史作品 */
.history-section {
    margin-top: 32rpx;
}

.history-title {
    display: block;
    font-size: 30rpx;
    font-weight: 700;
    color: #1f2d3d;
    margin-bottom: 16rpx;
}

.history-empty {
    text-align: center;
    color: #9ca3af;
    font-size: 26rpx;
    padding: 48rpx 0;
    background: #ffffff;
    border-radius: 20rpx;
}

.history-list {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
}

.history-card {
    display: flex;
    align-items: center;
    background: #ffffff;
    border-radius: 20rpx;
    padding: 16rpx;
    box-shadow: 0 8rpx 20rpx rgba(79, 124, 255, 0.06);
}

.history-cover {
    width: 140rpx;
    height: 100rpx;
    border-radius: 14rpx;
    background: #f3f4f6;
    flex-shrink: 0;
}

.history-body {
    flex: 1;
    padding: 0 20rpx;
    overflow: hidden;
}

.history-name {
    display: block;
    font-size: 30rpx;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 8rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.history-meta {
    font-size: 22rpx;
    color: #9ca3af;
}

.history-arrow {
    font-size: 40rpx;
    color: #c7d2e5;
    padding: 0 12rpx;
}

/* 结果页 */
.result {
    min-height: 100vh;
    box-sizing: border-box;
    padding-top: 100rpx;
}

.result-topbar {
    position: fixed;
    left: 0;
    right: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 88rpx;
    padding: 0 32rpx;
    background: rgba(255, 255, 255, 0.96);
    box-shadow: 0 2rpx 12rpx rgba(79, 124, 255, 0.06);
}

.back-btn {
    font-size: 30rpx;
    color: #4f7cff;
    font-weight: 600;
    width: 140rpx;
}

.result-title {
    font-size: 34rpx;
    font-weight: 700;
    color: #1f2d3d;
}

.back-placeholder {
    width: 140rpx;
}

.comic-wrap {
    margin-top: 24rpx;
}

.comic-title {
    display: block;
    font-size: 30rpx;
    font-weight: 700;
    color: #1f2d3d;
    margin-bottom: 16rpx;
}

.comic-swiper {
    height: 720rpx;
    border-radius: 20rpx;
    overflow: hidden;
}

.comic-swiper-item {
    display: flex;
    align-items: stretch;
}

.comic-frame {
    width: 100%;
    background: #ffffff;
    border-radius: 20rpx;
    overflow: hidden;
    box-shadow: 0 12rpx 30rpx rgba(79, 124, 255, 0.12);
}

.comic-img {
    width: 100%;
    height: 560rpx;
    background: #f3f4f6;
}

.caption-box {
    padding: 20rpx 24rpx 24rpx;
}

.caption-index {
    display: block;
    font-size: 22rpx;
    font-weight: 700;
    color: #4f7cff;
    margin-bottom: 8rpx;
}

.comic-caption {
    display: block;
    font-size: 28rpx;
    color: #1f2937;
    line-height: 1.6;
}
</style>
