<script setup>
import { ref } from 'vue'
import { askAssistant } from '../../api/index.js'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0

const messages = ref([
    { role: 'assistant', content: '你好呀～我是你的小伙伴！你可以问我：为什么天是蓝的？小鸟为什么会飞？' },
])
const inputText = ref('')
const loading = ref(false)
const scrollInto = ref('')

// --- 语音输入(浏览器原生 Web Speech API) ---
const recording = ref(false)
const voiceSupported = typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition)
let recognition = null

function toggleVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
        uni.showToast({ title: '当前浏览器不支持语音，请用 Chrome/Edge', icon: 'none' })
        return
    }
    if (recording.value) {
        if (recognition) recognition.stop()
        return
    }
    recognition = new SR()
    recognition.lang = 'zh-CN'
    recognition.continuous = false
    recognition.interimResults = true

    recognition.onresult = (e) => {
        let transcript = ''
        for (let i = 0; i < e.results.length; i++) {
            transcript += e.results[i][0].transcript
        }
        inputText.value = transcript
    }
    recognition.onend = () => {
        recording.value = false
        recognition = null
    }
    recognition.onerror = (e) => {
        recording.value = false
        recognition = null
        if (e.error === 'not-allowed') {
            uni.showToast({ title: '请允许浏览器使用麦克风', icon: 'none' })
        } else if (e.error !== 'no-speech' && e.error !== 'aborted') {
            uni.showToast({ title: '没听清，再说一次吧', icon: 'none' })
        }
    }

    recognition.start()
    recording.value = true
}

function goBack() {
    uni.reLaunch({ url: '/pages/child/home' })
}

async function send() {
    const text = inputText.value.trim()
    if (!text || loading.value) return
    messages.value.push({ role: 'user', content: text })
    inputText.value = ''
    loading.value = true
    try {
        const history = messages.value.slice(0, -1).map((m) => ({ role: m.role, content: m.content }))
        const res = await askAssistant(text, history)
        messages.value.push({ role: 'assistant', content: res?.data?.reply || '（我没有听清，再问一次吧）' })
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
            <text class="header-title">🤖 十万个为什么</text>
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

                <view v-if="loading" class="msg-row left">
                    <view class="bubble bubble-ai">
                        <text class="bubble-text">我想想呀…</text>
                    </view>
                </view>

                <view class="scroll-anchor" />
            </view>
        </scroll-view>

        <!-- 输入栏 -->
        <view class="input-bar">
            <button v-if="voiceSupported" class="mic-btn" :class="{ recording }" @click="toggleVoice">
                {{ recording ? '🔴' : '🎤' }}
            </button>
            <input
                v-model="inputText"
                class="input"
                placeholder="说说你的问题…"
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
    background: linear-gradient(180deg, #fff7f0 0%, #ffeef0 100%);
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
    color: #ff8c78;
    padding: 8rpx 0;
}

.header-title {
    font-size: 34rpx;
    font-weight: 700;
    color: #3d2a1f;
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
    max-width: 78%;
    border-radius: 28rpx;
    padding: 24rpx 28rpx;
}

.bubble-user {
    background: linear-gradient(135deg, #ff8c78 0%, #ffab98 100%);
    border-top-right-radius: 8rpx;
}

.bubble-ai {
    background: #ffffff;
    border-top-left-radius: 8rpx;
    box-shadow: 0 6rpx 16rpx rgba(255, 140, 120, 0.12);
}

.bubble-text {
    font-size: 30rpx;
    line-height: 1.6;
    color: #2a2018;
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

.mic-btn {
    width: 88rpx;
    height: 88rpx;
    line-height: 88rpx;
    padding: 0;
    margin: 0;
    border-radius: 50%;
    font-size: 40rpx;
    background: #fff5f2;
    border: 2rpx solid #ffd9cd;
    flex-shrink: 0;
}

.mic-btn.recording {
    background: #ffe0d6;
    border-color: #ff9b85;
}

.input {
    flex: 1;
    height: 88rpx;
    line-height: 88rpx;
    padding: 0 28rpx;
    border-radius: 999rpx;
    background: #fffaf7;
    border: 2rpx solid #ffe0d6;
    font-size: 28rpx;
    color: #2a2018;
}

.send-btn {
    width: 128rpx;
    height: 88rpx;
    line-height: 88rpx;
    padding: 0;
    border-radius: 999rpx;
    font-size: 28rpx;
    font-weight: 600;
    background: linear-gradient(135deg, #ff8c78 0%, #ffab98 100%);
    color: #fff;
}

.send-btn[disabled] {
    opacity: 0.6;
}
</style>
