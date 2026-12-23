<script setup>
import { ref } from 'vue'
import { askAssistant as apiAssistant } from '../../api/index.js'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0

const messages = ref([
    { role: 'assistant', content: '你好呀～我是你的教学小助手，可以帮你设计方案、解答幼儿行为问题、写家长话术。有什么想知道的尽管问我！' },
])
const inputText = ref('')
const loading = ref(false)
const scrollInto = ref('')

function goBack() {
    uni.reLaunch({ url: '/pages/teacher/home' })
}

async function send() {
    const text = inputText.value.trim()
    if (!text || loading.value) return
    messages.value.push({ role: 'user', content: text })
    inputText.value = ''
    loading.value = true
    try {
        // 历史 = 本次提问之前的所有消息
        const history = messages.value.slice(0, -1).map((m) => ({ role: m.role, content: m.content }))
        const res = await apiAssistant(text, history)
        messages.value.push({ role: 'assistant', content: res?.data?.reply || '（没有收到回复，请重试）' })
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
        scrollInto.value = 'msg-' + (messages.value.length - 1)
    }
}
</script>

<template>
    <view class="page">
        <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />

        <!-- 顶栏 -->
        <view class="header">
            <text class="back" @click="goBack">‹ 返回</text>
            <text class="header-title">🤖 AI 教学助手</text>
            <text class="header-right" />
        </view>

        <!-- 聊天区 -->
        <scroll-view class="chat-area" scroll-y :scroll-into-view="scrollInto" scroll-with-animation>
            <view class="msg-list">
                <view
                    v-for="(m, i) in messages"
                    :key="i"
                    :id="'msg-' + i"
                    class="msg-row"
                    :class="m.role === 'user' ? 'right' : 'left'"
                >
                    <view class="bubble" :class="m.role === 'user' ? 'bubble-user' : 'bubble-ai'">
                        <text class="bubble-text">{{ m.content }}</text>
                    </view>
                </view>

                <!-- 输入中占位 -->
                <view v-if="loading" class="msg-row left">
                    <view class="bubble bubble-ai">
                        <text class="bubble-text">正在思考…</text>
                    </view>
                </view>

                <view class="scroll-anchor" />
            </view>
        </scroll-view>

        <!-- 输入栏 -->
        <view class="input-bar">
            <input
                v-model="inputText"
                class="input"
                placeholder="输入你的问题…"
                confirm-type="send"
                :disabled="loading"
                @confirm="send"
            />
            <button class="send-btn" :disabled="loading || !inputText.trim()" @click="send">
                {{ loading ? '…' : '发送' }}
            </button>
        </view>
    </view>
</template>

<style scoped>
.page {
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: linear-gradient(180deg, #f6f8ff 0%, #eef3ff 100%);
    box-sizing: border-box;
}

.status-bar {
    width: 100%;
    flex-shrink: 0;
}

.header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16rpx 32rpx;
    flex-shrink: 0;
}

.back {
    font-size: 28rpx;
    color: #4f7cff;
    padding: 8rpx 0;
}

.header-title {
    font-size: 32rpx;
    font-weight: 700;
    color: #1f2d3d;
}

.header-right {
    width: 88rpx;
}

.chat-area {
    flex: 1;
    overflow: hidden;
}

.msg-list {
    padding: 24rpx 32rpx 32rpx;
    display: flex;
    flex-direction: column;
}

.msg-row {
    display: flex;
    margin-bottom: 24rpx;
}

.msg-row.right {
    justify-content: flex-end;
}

.msg-row.left {
    justify-content: flex-start;
}

.bubble {
    max-width: 76%;
    border-radius: 20rpx;
    padding: 20rpx 24rpx;
}

.bubble-user {
    background: linear-gradient(135deg, #4f7cff 0%, #6a8dff 100%);
    border-top-right-radius: 6rpx;
}

.bubble-ai {
    background: #ffffff;
    border-top-left-radius: 6rpx;
    box-shadow: 0 6rpx 16rpx rgba(79, 124, 255, 0.08);
}

.bubble-text {
    font-size: 28rpx;
    line-height: 1.6;
    color: #1f2937;
    white-space: pre-wrap;
    word-break: break-word;
}

.bubble-user .bubble-text {
    color: #ffffff;
}

.scroll-anchor {
    height: 1rpx;
}

.input-bar {
    display: flex;
    align-items: center;
    gap: 16rpx;
    padding: 16rpx 24rpx;
    padding-bottom: calc(16rpx + constant(safe-area-inset-bottom));
    padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
    background: #ffffff;
    box-shadow: 0 -6rpx 20rpx rgba(0, 0, 0, 0.06);
    flex-shrink: 0;
}

.input {
    flex: 1;
    height: 76rpx;
    line-height: 76rpx;
    padding: 0 24rpx;
    border-radius: 999rpx;
    background: #f3f6ff;
    border: 2rpx solid #e0e8ff;
    font-size: 28rpx;
    color: #111827;
}

.send-btn {
    width: 120rpx;
    height: 76rpx;
    line-height: 76rpx;
    padding: 0;
    border-radius: 999rpx;
    font-size: 28rpx;
    font-weight: 600;
    background: linear-gradient(135deg, #4f7cff 0%, #6a8dff 100%);
    color: #fff;
}

.send-btn[disabled] {
    opacity: 0.6;
}
</style>
