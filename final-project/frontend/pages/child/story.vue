<script setup>
import { ref, computed, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getScore, getComicDetail } from '../../api/index.js'
import { fullUrl } from '../../api/request.js'

const groupId = ref('')
const title = ref('')
const frames = ref([])        // [{ id, imageUrl, caption, frameIndex }]
const current = ref(0)        // swiper 当前帧索引
const text = ref('')
const score = ref(null)       // 结构化评分 { total, dimensions, praise, suggestion }
const scoreText = ref('')     // 兜底纯文本
const loading = ref(false)
const loadingComic = ref(false)
const showDetail = ref(false)
const openDim = ref(0)   // 展开评语的维度索引,-1 表示全收起
const submitted = ref(false)   // 是否已提交评分

// 改了故事内容就解锁提交(需要重新评分)
watch(text, () => {
    if (submitted.value) submitted.value = false
})

// 把 0-100 总分换算成 1-5 颗星
const stars = computed(() => {
    if (!score.value || typeof score.value.total !== 'number') return 0
    return Math.max(1, Math.min(5, Math.round(score.value.total / 20)))
})

const starWord = computed(() => {
    if (stars.value >= 5) return '太棒了！'
    if (stars.value === 4) return '真厉害！'
    if (stars.value === 3) return '很不错！'
    return '继续加油！'
})

// --- 语音输入(浏览器原生 Web Speech API) ---
const recording = ref(false)
const voiceSupported = typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition)
let recognition = null
let voiceBaseText = '' // 点开始前的文本,识别结果会拼在它后面

function startVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
        uni.showToast({ title: '当前浏览器不支持语音输入，请用 Chrome/Edge', icon: 'none' })
        return
    }
    if (recording.value) {
        stopVoice()
        return
    }

    recognition = new SR()
    recognition.lang = 'zh-CN'
    recognition.continuous = false      // 说一句停一句,适合孩子
    recognition.interimResults = true   // 实时出字,边说边显示
    voiceBaseText = text.value

    recognition.onresult = (e) => {
        let transcript = ''
        for (let i = 0; i < e.results.length; i++) {
            transcript += e.results[i][0].transcript
        }
        text.value = voiceBaseText + transcript
    }
    recognition.onend = () => {
        recording.value = false
        recognition = null
    }
    recognition.onerror = (e) => {
        recording.value = false
        recognition = null
        if (e.error === 'not-allowed') {
            uni.showToast({ title: '麦克风被拒绝，请允许浏览器使用麦克风', icon: 'none' })
        } else if (e.error !== 'no-speech' && e.error !== 'aborted') {
            uni.showToast({ title: '没听清，再说一次吧', icon: 'none' })
        }
    }

    recognition.start()
    recording.value = true
}

function stopVoice() {
    if (recognition) recognition.stop()
}

onLoad(async (query) => {
    groupId.value = query?.groupId ? decodeURIComponent(query.groupId) : ''
    if (groupId.value) {
        await loadComic()
    }
})

async function loadComic() {
    loadingComic.value = true
    try {
        const res = await getComicDetail(groupId.value)
        const data = res?.data || {}
        title.value = data.title || ''
        frames.value = data.frames || []
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loadingComic.value = false
    }
}

function onSwiperChange(e) {
    current.value = e.detail.current
}

async function submit() {
    if (!text.value.trim()) {
        uni.showToast({ title: '请先写一段话', icon: 'none' })
        return
    }
    loading.value = true
    try {
        const coverId = frames.value[0]?.id || ''
        const res = await getScore(text.value.trim(), coverId, groupId.value)
        const data = res?.data?.score
        if (data && typeof data === 'object') {
            score.value = data
            scoreText.value = ''
        } else {
            score.value = null
            scoreText.value = res?.data?.score_response || '暂无评分结果'
        }
        submitted.value = true
        uni.showToast({ title: '评分完成', icon: 'success' })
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
            <text class="title">{{ title || '看图说话' }}</text>
            <text class="subtitle">左右滑动看图，然后写一个小故事</text>
        </view>

        <!-- 滑动看图 -->
        <view v-if="loadingComic" class="empty">加载中...</view>
        <view v-else-if="frames.length" class="comic-box">
            <swiper class="swiper" :indicator-dots="true" :circular="false" @change="onSwiperChange">
                <swiper-item v-for="f in frames" :key="f.id" class="swiper-item">
                    <view class="frame">
                        <image :src="fullUrl(f.imageUrl)" mode="aspectFill" class="frame-img" />
                        <view class="caption-box">
                            <text class="caption-index">第 {{ f.frameIndex || (current + 1) }} 幕</text>
                            <text v-if="f.caption" class="caption">{{ f.caption }}</text>
                        </view>
                    </view>
                </swiper-item>
            </swiper>
        </view>
        <view v-else class="empty">这部连环画没有图片</view>

        <!-- 写短文 -->
        <view class="card">
            <text class="label">我的故事</text>
            <textarea
                v-model="text"
                class="textarea"
                placeholder="这个连环画讲了什么？发生了什么？写下来吧..."
            />
            <button
                v-if="voiceSupported"
                class="btn btn-voice"
                :class="{ recording }"
                @click="startVoice"
            >
                {{ recording ? '🔴 正在听，点一下结束' : '🎤 按住说话（说给手机听）' }}
            </button>
            <button class="btn btn-primary" :disabled="loading || !text.trim() || submitted" @click="submit">
                {{ loading ? '评分中...' : (submitted ? '已评分 ✓' : '提交评分') }}
            </button>
        </view>

        <!-- 评分结果 -->
        <view v-if="score" class="card result">
            <!-- 大星星 + 鼓励语 -->
            <view class="stars-box">
                <view class="stars">
                    <text v-for="n in 5" :key="n" class="star" :class="{ lit: n <= stars }">⭐</text>
                </view>
                <text class="star-word">{{ starWord }}</text>
                <text class="total-hint">{{ score.total }} 分</text>
            </view>

            <!-- 大号表扬 -->
            <view class="praise-box">
                <text class="praise-text">{{ score.praise }}</text>
            </view>

            <!-- 老师悄悄话(折叠) -->
            <view class="detail-toggle" @click="showDetail = !showDetail">
                <text>{{ showDetail ? '收起' : '🔍 老师悄悄话' }}</text>
                <text class="toggle-arrow">{{ showDetail ? '▴' : '▾' }}</text>
            </view>
            <view v-if="showDetail" class="detail-box">
                <view v-for="(d, i) in score.dimensions" :key="i" class="dim-item" @click="openDim = (openDim === i ? -1 : i)">
                    <view class="dim-head">
                        <text class="dim-name">{{ d.name }}</text>
                        <text class="dim-score">{{ d.score }} 分</text>
                    </view>
                    <view class="dim-bar">
                        <view class="dim-bar-fill" :style="{ width: Math.max(0, Math.min(100, (Number(d.score) / 20) * 100)) + '%' }"></view>
                    </view>
                    <text v-if="openDim === i" class="dim-comment">{{ d.comment }}</text>
                </view>
                <view v-if="score.suggestion" class="suggest-box">
                    <text class="suggest-label">小建议</text>
                    <text class="suggest-text">{{ score.suggestion }}</text>
                </view>
            </view>
        </view>

        <view v-else-if="scoreText" class="card result">
            <text class="score-text">{{ scoreText }}</text>
        </view>
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 32rpx;
    background: linear-gradient(180deg, #fff7f0 0%, #ffeef0 100%);
    box-sizing: border-box;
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
    padding: 80rpx 0;
}

.comic-box {
    margin-bottom: 24rpx;
}

.swiper {
    height: 720rpx;
    border-radius: 20rpx;
    overflow: hidden;
}

.swiper-item {
    display: flex;
    align-items: stretch;
}

.frame {
    width: 100%;
    background: #ffffff;
    border-radius: 20rpx;
    overflow: hidden;
    box-shadow: 0 12rpx 30rpx rgba(255, 140, 120, 0.12);
}

.frame-img {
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
    color: #ff8c78;
    margin-bottom: 8rpx;
}

.caption {
    display: block;
    font-size: 28rpx;
    color: #2a2018;
    line-height: 1.6;
}

.card {
    background: #ffffff;
    border-radius: 28rpx;
    padding: 28rpx;
    box-shadow: 0 12rpx 30rpx rgba(255, 140, 120, 0.10);
    margin-bottom: 24rpx;
}

.label {
    display: block;
    font-size: 28rpx;
    font-weight: 600;
    color: #4b362a;
    margin-bottom: 14rpx;
}

.textarea {
    width: 100%;
    min-height: 220rpx;
    box-sizing: border-box;
    padding: 20rpx;
    border: 2rpx solid #ffe0d6;
    border-radius: 18rpx;
    background: #fffaf7;
    font-size: 28rpx;
    color: #2a2018;
}

.btn {
    width: 100%;
    border-radius: 999rpx;
    font-size: 30rpx;
    font-weight: 600;
    margin-top: 20rpx;
}

.btn-primary {
    background: linear-gradient(135deg, #ff8c78 0%, #ffab98 100%);
    color: #fff;
}

.btn-voice {
    background: #fff5f2;
    color: #ff8c78;
    border: 2rpx solid #ffd9cd;
    font-weight: 500;
}

.btn-voice.recording {
    background: #ffe8e3;
    color: #e0533f;
    border-color: #ff9b85;
}

.result {
    margin-top: 0;
}

.stars-box {
    text-align: center;
    padding: 28rpx 0 24rpx;
    background: linear-gradient(135deg, #ff8c78 0%, #ffab98 100%);
    border-radius: 20rpx;
    margin-bottom: 24rpx;
}

.stars {
    display: flex;
    justify-content: center;
    gap: 8rpx;
    margin-bottom: 12rpx;
}

.star {
    font-size: 60rpx;
    line-height: 1;
    filter: grayscale(1) opacity(0.35);
}

.star.lit {
    filter: none;
}

.star-word {
    display: block;
    font-size: 40rpx;
    font-weight: 700;
    color: #fff;
    margin-bottom: 6rpx;
}

.total-hint {
    display: block;
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.9);
}

.praise-box {
    padding: 24rpx;
    margin-bottom: 16rpx;
    background: #fffaf7;
    border: 2rpx solid #ffe0d6;
    border-radius: 18rpx;
}

.praise-text {
    display: block;
    font-size: 34rpx;
    font-weight: 600;
    color: #2a2018;
    line-height: 1.7;
}

.detail-toggle {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8rpx;
    padding: 16rpx 0;
    font-size: 26rpx;
    color: #b09a8a;
}

.toggle-arrow {
    font-size: 22rpx;
    color: #b09a8a;
}

.detail-box {
    border-top: 2rpx dashed #ffe0d6;
    padding-top: 16rpx;
}

.dim-item {
    padding: 16rpx;
    margin-bottom: 12rpx;
    background: #fffaf7;
    border: 2rpx solid #ffe0d6;
    border-radius: 14rpx;
}

.dim-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8rpx;
}

.dim-name {
    font-size: 26rpx;
    font-weight: 600;
    color: #4b362a;
}

.dim-score {
    font-size: 26rpx;
    font-weight: 700;
    color: #ff8c78;
}

.dim-bar {
    height: 16rpx;
    background: #ffe0d6;
    border-radius: 999rpx;
    margin-top: 12rpx;
    overflow: hidden;
}

.dim-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, #ff8c78 0%, #ffab98 100%);
    border-radius: 999rpx;
    transition: width 0.3s ease;
}

.dim-comment {
    font-size: 24rpx;
    color: #8a6f5f;
    line-height: 1.6;
    margin-top: 12rpx;
}

.suggest-box {
    padding: 16rpx;
    margin-top: 4rpx;
    background: #fffaf7;
    border: 2rpx solid #ffe0d6;
    border-radius: 14rpx;
}

.suggest-label {
    display: block;
    font-size: 24rpx;
    font-weight: 700;
    color: #ff8c78;
    margin-bottom: 6rpx;
}

.suggest-text {
    display: block;
    font-size: 24rpx;
    color: #8a6f5f;
    line-height: 1.6;
}

.score-text {
    font-size: 28rpx;
    color: #2a2018;
    line-height: 1.7;
    white-space: pre-wrap;
}
</style>
