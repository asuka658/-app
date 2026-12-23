<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { createClass, getMyClass } from '../../api/index.js'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
const classInfo = ref(null)   // 班级信息
const students = ref([])      // 学生列表
const name = ref('')          // 新建班级名输入
const loading = ref(false)
const creating = ref(false)

async function load() {
    loading.value = true
    try {
        const res = await getMyClass()
        classInfo.value = res?.data?.class || null
        students.value = res?.data?.students || []
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
    }
}

onShow(load)

async function doCreate() {
    if (!name.value.trim()) {
        uni.showToast({ title: '请填写班级名称', icon: 'none' })
        return
    }
    creating.value = true
    try {
        const res = await createClass(name.value.trim())
        classInfo.value = res?.data?.class || null
        uni.showToast({ title: '班级创建成功', icon: 'success' })
        await load()
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        creating.value = false
    }
}

function copyCode() {
    if (!classInfo.value?.inviteCode) return
    uni.setClipboardData({
        data: classInfo.value.inviteCode,
        success: () => uni.showToast({ title: '邀请码已复制', icon: 'success' })
    })
}

function openStudent(s) {
    uni.navigateTo({
        url: `/pages/teacher/student-works?studentId=${s.id}&nickname=${encodeURIComponent(s.nickname || s.username)}`
    })
}
</script>

<template>
    <view class="page">
        <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />

        <!-- 未建班 -->
        <view v-if="!loading && !classInfo" class="card">
            <text class="card-title">创建你的班级</text>
            <text class="card-desc">创建后会生成一个邀请码，发给小朋友就能加入</text>
            <input v-model="name" class="input" placeholder="班级名，如：向日葵班" />
            <button class="btn btn-primary" :disabled="creating" @click="doCreate">
                {{ creating ? '创建中...' : '创建班级' }}
            </button>
        </view>

        <!-- 已建班 -->
        <view v-else-if="classInfo">
            <view class="card">
                <text class="card-title">{{ classInfo.name }}</text>
                <view class="invite-box" @click="copyCode">
                    <text class="invite-label">邀请码（点按复制）</text>
                    <text class="invite-code">{{ classInfo.inviteCode }}</text>
                </view>
            </view>

            <view class="card">
                <text class="card-title">班级小朋友（{{ students.length }}）</text>
                <view v-if="!students.length" class="empty">还没有小朋友加入，把邀请码发给家长吧</view>
                <view v-else class="student-list">
                    <view v-for="s in students" :key="s.id" class="student-item" @click="openStudent(s)">
                        <view class="student-info">
                            <text class="student-name">{{ s.nickname || s.username }}</text>
                            <text class="student-count">看图说话 {{ s.storyCount }} · 梦想 {{ s.dreamCount }}</text>
                        </view>
                        <text class="arrow">›</text>
                    </view>
                </view>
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

.status-bar {
    width: 100%;
}

.card {
    background: #ffffff;
    border-radius: 28rpx;
    padding: 32rpx;
    margin-bottom: 24rpx;
    box-shadow: 0 12rpx 30rpx rgba(79, 124, 255, 0.08);
}

.card-title {
    display: block;
    font-size: 32rpx;
    font-weight: 700;
    color: #1f2d3d;
    margin-bottom: 16rpx;
}

.card-desc {
    display: block;
    font-size: 26rpx;
    color: #6b7280;
    line-height: 1.6;
    margin-bottom: 20rpx;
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
    margin-bottom: 20rpx;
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

.invite-box {
    background: #eef3ff;
    border-radius: 20rpx;
    padding: 28rpx;
    text-align: center;
}

.invite-label {
    display: block;
    font-size: 24rpx;
    color: #6b7280;
    margin-bottom: 12rpx;
}

.invite-code {
    display: block;
    font-size: 60rpx;
    font-weight: 800;
    letter-spacing: 12rpx;
    color: #4f7cff;
}

.empty {
    text-align: center;
    color: #9ca3af;
    font-size: 26rpx;
    padding: 60rpx 0;
}

.student-list {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
}

.student-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f9fbff;
    border-radius: 18rpx;
    padding: 24rpx;
}

.student-name {
    display: block;
    font-size: 30rpx;
    font-weight: 600;
    color: #111827;
    margin-bottom: 8rpx;
}

.student-count {
    display: block;
    font-size: 24rpx;
    color: #9ca3af;
}

.arrow {
    font-size: 44rpx;
    color: #c4cfe8;
}
</style>
