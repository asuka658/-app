<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { generatePlan as apiPlan } from '../../api/index.js'
import AppTabbar from '../../components/app-tabbar.vue'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
const type = ref('teaching')
const ageGroup = ref('中班')
const field = ref('语言')
const topic = ref('')
const requirement = ref('')
const plan = ref(null)
const loading = ref(false)

const ageOptions = ['小班', '中班', '大班']
const fieldOptions = ['语言', '科学', '艺术', '健康', '社会']

onLoad((query) => {
    if (query && query.type === 'game') type.value = 'game'
})

async function doGenerate() {
    if (!topic.value.trim()) {
        uni.showToast({ title: '请填写主题', icon: 'none' })
        return
    }
    loading.value = true
    plan.value = null
    try {
        const res = await apiPlan(type.value, {
            ageGroup: ageGroup.value,
            field: field.value,
            topic: topic.value.trim(),
            requirement: requirement.value.trim(),
        })
        plan.value = res?.data?.plan || null
        if (!plan.value) {
            uni.showToast({ title: '方案生成失败', icon: 'none' })
        }
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
    }
}

function copy() {
    if (!plan.value) return
    const lines = [plan.value.title || '']
    for (const s of plan.value.sections || []) {
        lines.push('')
        lines.push('【' + s.title + '】')
        lines.push(s.content || '')
    }
    uni.setClipboardData({
        data: lines.join('\n'),
        success: () => uni.showToast({ title: '已复制', icon: 'success' }),
    })
}
</script>

<template>
    <view class="page">
        <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
        <view class="header">
            <text class="title">{{ type === 'teaching' ? '📖 教学活动方案' : '🧩 游戏活动方案' }}</text>
            <text class="subtitle">{{ type === 'teaching' ? '输入主题，生成一份可直接上课的活动方案' : '输入主题，生成一份可直接带着玩的游戏方案' }}</text>
        </view>

        <view class="card">
            <!-- 类型切换 -->
            <view class="type-tabs">
                <view class="type-tab" :class="{ active: type === 'teaching' }" @click="type = 'teaching'">教学活动</view>
                <view class="type-tab" :class="{ active: type === 'game' }" @click="type = 'game'">游戏活动</view>
            </view>

            <text class="label">年龄班</text>
            <view class="chips">
                <view v-for="a in ageOptions" :key="a" class="chip" :class="{ active: ageGroup === a }" @click="ageGroup = a">{{ a }}</view>
            </view>

            <text class="label">领域</text>
            <view class="chips">
                <view v-for="f in fieldOptions" :key="f" class="chip" :class="{ active: field === f }" @click="field = f">{{ f }}</view>
            </view>

            <text class="label">主题</text>
            <input v-model="topic" class="input" placeholder="例如：春天的颜色" />

            <text class="label">补充需求（选填）</text>
            <textarea v-model="requirement" class="textarea" placeholder="比如：要包含手工环节、控制在 20 分钟内等" />

            <button class="btn btn-primary" :disabled="loading || !topic.trim()" @click="doGenerate">
                {{ loading ? '生成中...' : '生成方案' }}
            </button>
        </view>

        <!-- 方案结果 -->
        <view v-if="plan" class="plan-box">
            <view class="plan-head">
                <text class="plan-title">{{ plan.title }}</text>
                <text class="copy-btn" @click="copy">📋 复制</text>
            </view>
            <view v-for="(s, i) in plan.sections" :key="i" class="section-item">
                <text class="section-title">{{ s.title }}</text>
                <text class="section-content">{{ s.content }}</text>
            </view>
        </view>

        <AppTabbar current="plan" />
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

.type-tabs {
    display: flex;
    background: #eef3ff;
    border-radius: 999rpx;
    padding: 6rpx;
    margin-bottom: 24rpx;
}

.type-tab {
    flex: 1;
    text-align: center;
    padding: 16rpx 0;
    border-radius: 999rpx;
    font-size: 28rpx;
    color: #6b7280;
}

.type-tab.active {
    background: #ffffff;
    color: #4f7cff;
    font-weight: 600;
    box-shadow: 0 4rpx 12rpx rgba(31, 45, 61, 0.08);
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

.input {
    width: 100%;
    box-sizing: border-box;
    height: 92rpx;
    line-height: 92rpx;
    padding: 0 24rpx;
    border: 2rpx solid #dbe4ff;
    border-radius: 18rpx;
    background: #f9fbff;
    font-size: 28rpx;
    color: #111827;
    cursor: text;
}

.textarea {
    width: 100%;
    min-height: 140rpx;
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

.plan-box {
    margin-top: 24rpx;
    background: #ffffff;
    border-radius: 28rpx;
    padding: 28rpx;
    box-shadow: 0 12rpx 30rpx rgba(79, 124, 255, 0.08);
}

.plan-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 20rpx;
}

.plan-title {
    font-size: 34rpx;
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
