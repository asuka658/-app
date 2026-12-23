<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getMyClass, joinClass } from '../../api/index.js'

const classInfo = ref(null)
const code = ref('')
const loading = ref(false)
const joining = ref(false)

async function load() {
    loading.value = true
    try {
        const res = await getMyClass()
        classInfo.value = res?.data?.class || null
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
    }
}

onShow(load)

async function doJoin() {
    if (!code.value.trim()) {
        uni.showToast({ title: '请填写邀请码', icon: 'none' })
        return
    }
    joining.value = true
    try {
        await joinClass(code.value.trim())
        uni.showToast({ title: '加入成功', icon: 'success' })
        code.value = ''
        await load()
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        joining.value = false
    }
}
</script>

<template>
    <view class="page">
        <!-- 已加入班级 -->
        <view v-if="classInfo" class="card">
            <text class="emoji">🏫</text>
            <text class="card-title">你所在的班级</text>
            <text class="class-name">{{ classInfo.name }}</text>
            <text class="card-desc">老师：{{ classInfo.teacherName || '未设置' }}</text>
        </view>

        <!-- 未加入班级 -->
        <view v-else class="card">
            <text class="emoji">🎒</text>
            <text class="card-title">加入你的班级</text>
            <text class="card-desc">问老师要一个邀请码，输入后就能加入啦</text>
            <input v-model="code" class="input" placeholder="输入 6 位邀请码" maxlength="6" />
            <button class="btn btn-primary" :disabled="joining" @click="doJoin">
                {{ joining ? '加入中...' : '加入班级' }}
            </button>
        </view>
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 32rpx;
    box-sizing: border-box;
    background: linear-gradient(180deg, #fff7f0 0%, #ffeef0 100%);
}

.card {
    background: #ffffff;
    border-radius: 28rpx;
    padding: 48rpx 32rpx;
    box-shadow: 0 12rpx 30rpx rgba(255, 140, 120, 0.10);
    text-align: center;
}

.emoji {
    display: block;
    font-size: 100rpx;
    margin-bottom: 20rpx;
}

.card-title {
    display: block;
    font-size: 34rpx;
    font-weight: 700;
    color: #3d2a1f;
    margin-bottom: 12rpx;
}

.class-name {
    display: block;
    font-size: 48rpx;
    font-weight: 800;
    color: #ff8c78;
    margin: 16rpx 0;
}

.card-desc {
    display: block;
    font-size: 26rpx;
    color: #8a6f5f;
    line-height: 1.6;
    margin-bottom: 24rpx;
}

.input {
    width: 100%;
    box-sizing: border-box;
    height: 92rpx;
    line-height: 92rpx;
    padding: 0 24rpx;
    border: 2rpx solid #ffe0d6;
    border-radius: 18rpx;
    background: #fffaf7;
    font-size: 32rpx;
    letter-spacing: 6rpx;
    text-align: center;
    color: #2a2018;
    margin-bottom: 24rpx;
}

.btn {
    width: 100%;
    border-radius: 999rpx;
    font-size: 30rpx;
    font-weight: 600;
}

.btn-primary {
    background: linear-gradient(135deg, #ff8c78 0%, #ffab98 100%);
    color: #fff;
}
</style>
