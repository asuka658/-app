<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { generateContent as apiGenerate } from '../../api/index.js'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0

// 7 种生成类型:儿歌/故事/古诗/谜语/评语 + 教学方案/游戏方案(结构化)
const TYPES = [
    { key: 'rhyme', label: '儿歌', icon: '🎵', title: '儿歌生成', placeholder: '例如：小兔子、春天、洗手歌', tip: '输入一个主题或关键词，生成朗朗上口的儿歌' },
    { key: 'story', label: '故事', icon: '📜', title: '故事生成', placeholder: '例如：勇敢的小鸭子', tip: '输入故事主题，生成一个温暖的小故事' },
    { key: 'poem', label: '古诗', icon: '🏮', title: '古诗生成', placeholder: '例如：春天的颜色、月亮', tip: '输入主题，生成一首儿童古诗 + 白话译文' },
    { key: 'riddle', label: '谜语', icon: '❓', title: '谜语生成', placeholder: '例如：小猫咪、彩虹', tip: '输入谜底主题，生成一个幼儿谜语' },
    { key: 'comment', label: '评语', icon: '✍️', title: '期末评语', placeholder: '例如：小明，中班，活泼好动，爱帮助人', tip: '输入孩子的特点，生成一段期末评语' },
    { key: 'teaching', label: '教学方案', icon: '📖', title: '教学活动方案', placeholder: '例如：春天的颜色', tip: '输入主题，生成一份可直接上课的活动方案', structured: true },
    { key: 'game', label: '游戏方案', icon: '🧩', title: '游戏活动方案', placeholder: '例如：小动物搬家', tip: '输入主题，生成一份可直接带着玩的游戏方案', structured: true },
]

const ageOptions = ['小班', '中班', '大班']
const fieldOptions = ['语言', '科学', '艺术', '健康', '社会']

const type = ref('rhyme')
const topic = ref('')
const ageGroup = ref('中班')
const field = ref('语言')
const requirement = ref('')
const result = ref('')
const plan = ref(null)
const loading = ref(false)

const current = computed(() => TYPES.find((t) => t.key === type.value) || TYPES[0])

onLoad((query) => {
    if (query && query.type && TYPES.some((t) => t.key === query.type)) {
        type.value = query.type
    }
})

function goBack() {
    uni.reLaunch({ url: '/pages/teacher/home' })
}

async function doGenerate() {
    if (!topic.value.trim()) {
        uni.showToast({ title: '请先填写主题', icon: 'none' })
        return
    }
    loading.value = true
    result.value = ''
    plan.value = null
    try {
        const res = await apiGenerate(type.value, topic.value.trim(), {
            ageGroup: ageGroup.value,
            field: field.value,
            requirement: requirement.value.trim(),
        })
        if (current.value.structured) {
            plan.value = res?.data?.plan || null
            if (!plan.value) uni.showToast({ title: '生成失败，请重试', icon: 'none' })
        } else {
            result.value = res?.data?.content || ''
            if (!result.value) uni.showToast({ title: '生成失败，请重试', icon: 'none' })
        }
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
    }
}

function copy() {
    let text = ''
    if (current.value.structured && plan.value) {
        const lines = [plan.value.title || '']
        for (const s of plan.value.sections || []) {
            lines.push('', '【' + s.title + '】', s.content || '')
        }
        text = lines.join('\n')
    } else if (result.value) {
        text = result.value
    }
    if (!text) return
    uni.setClipboardData({
        data: text,
        success: () => uni.showToast({ title: '已复制', icon: 'success' }),
    })
}
</script>

<template>
    <view class="page">
        <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
        <view class="nav-bar">
            <text class="back" @click="goBack">‹ 返回</text>
        </view>
        <view class="header">
            <text class="title">{{ current.icon }} {{ current.title }}</text>
            <text class="subtitle">{{ current.tip }}</text>
        </view>

        <view class="card">
            <!-- 结构化方案:年龄班 + 领域 -->
            <view v-if="current.structured">
                <text class="label">年龄班</text>
                <view class="chips">
                    <view v-for="a in ageOptions" :key="a" class="chip" :class="{ active: ageGroup === a }" @click="ageGroup = a">{{ a }}</view>
                </view>

                <text class="label">领域</text>
                <view class="chips">
                    <view v-for="f in fieldOptions" :key="f" class="chip" :class="{ active: field === f }" @click="field = f">{{ f }}</view>
                </view>
            </view>

            <text class="label">主题</text>
            <textarea v-model="topic" class="textarea" :placeholder="current.placeholder" auto-height :maxlength="-1" />

            <view v-if="current.structured">
                <text class="label">补充需求（选填）</text>
                <textarea v-model="requirement" class="textarea" placeholder="比如：要包含手工环节、控制在 20 分钟内等" auto-height :maxlength="-1" />
            </view>

            <button class="btn btn-primary" :disabled="loading || !topic.trim()" @click="doGenerate">
                {{ loading ? '生成中...' : '生成' + current.label }}
            </button>
        </view>

        <!-- 结构化方案结果 -->
        <view v-if="current.structured && plan" class="result-box">
            <view class="result-head">
                <text class="result-title">{{ plan.title }}</text>
                <text class="copy-btn" @click="copy">📋 复制</text>
            </view>
            <view v-for="(s, i) in plan.sections" :key="i" class="section-item">
                <text class="section-title">{{ s.title }}</text>
                <text class="section-content">{{ s.content }}</text>
            </view>
        </view>

        <!-- 文本结果 -->
        <view v-else-if="result" class="result-box">
            <view class="result-head">
                <text class="result-title">{{ current.label }} · 结果</text>
                <text class="copy-btn" @click="copy">📋 复制</text>
            </view>
            <text class="result-content">{{ result }}</text>
        </view>

    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 32rpx;
    padding-bottom: 40rpx;
    background: linear-gradient(180deg, #f6f8ff 0%, #eef3ff 100%);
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
    color: #4f7cff;
    padding: 8rpx 0;
}

.header {
    padding: 20rpx 8rpx 28rpx;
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

.chips {
    display: flex;
    flex-wrap: wrap;
    gap: 16rpx;
}

.chip {
    padding: 14rpx 30rpx;
    border-radius: 999rpx;
    background: #f9fbff;
    border: 2rpx solid #e6ecff;
    font-size: 26rpx;
    color: #6b7280;
}

.chip.active {
    border-color: #4f7cff;
    background: #eef3ff;
    color: #4f7cff;
    font-weight: 600;
}

.textarea {
    width: 100%;
    min-height: 120rpx;
    box-sizing: border-box;
    padding: 20rpx;
    border: 2rpx solid #dbe4ff;
    border-radius: 18rpx;
    background: #f9fbff;
    font-size: 28rpx;
    color: #111827;
}

.btn {
    width: 100%;
    border-radius: 999rpx;
    font-size: 30rpx;
    font-weight: 600;
    margin-top: 24rpx;
}

.btn-primary {
    background: linear-gradient(135deg, #4f7cff 0%, #6a8dff 100%);
    color: #fff;
}

.result-box {
    margin-top: 24rpx;
    background: #ffffff;
    border-radius: 28rpx;
    padding: 28rpx;
    box-shadow: 0 12rpx 30rpx rgba(79, 124, 255, 0.08);
}

.result-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20rpx;
}

.result-title {
    font-size: 30rpx;
    font-weight: 700;
    color: #111827;
    flex: 1;
    margin-right: 16rpx;
}

.copy-btn {
    font-size: 26rpx;
    color: #4f7cff;
    background: #eef3ff;
    padding: 10rpx 22rpx;
    border-radius: 999rpx;
    flex-shrink: 0;
}

.result-content {
    display: block;
    font-size: 28rpx;
    color: #1f2937;
    line-height: 1.8;
    white-space: pre-wrap;
    word-break: break-word;
}

.section-item {
    padding: 20rpx;
    margin-bottom: 16rpx;
    background: #f9fbff;
    border: 2rpx solid #e6ecff;
    border-radius: 14rpx;
}

.section-title {
    display: block;
    font-size: 28rpx;
    font-weight: 700;
    color: #4f7cff;
    margin-bottom: 10rpx;
}

.section-content {
    display: block;
    font-size: 26rpx;
    color: #1f2937;
    line-height: 1.7;
    white-space: pre-wrap;
}
</style>
