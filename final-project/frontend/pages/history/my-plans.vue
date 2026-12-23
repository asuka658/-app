<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getHistory, deletePlan } from '../../api/index.js'
import { formatDate } from '../../utils/format.js'

const data = ref(null)
const loading = ref(false)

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

onShow(load)

function typeName(t) {
    return t === 'teaching' ? '教学活动' : '游戏活动'
}

function onDelete(p) {
    uni.showModal({
        title: '删除方案',
        content: `确定删除「${p.title || '未命名方案'}」吗？删除后无法恢复。`,
        confirmColor: '#ff4d4f',
        success: async (res) => {
            if (!res.confirm) return
            try {
                await deletePlan(p._id)
                uni.showToast({ title: '已删除', icon: 'success' })
                load()
            } catch (e) {
                // request.js 已弹 toast
            }
        }
    })
}
</script>

<template>
    <view class="page">
        <view v-if="loading" class="empty">加载中...</view>
        <view v-else-if="data?.plans?.length" class="list">
            <view v-for="p in data.plans" :key="p._id" class="item">
                <view class="item-head">
                    <text class="item-title">{{ p.title }}</text>
                    <text class="item-type">{{ typeName(p.type) }}</text>
                </view>
                <view class="item-foot">
                    <text class="item-time">{{ formatDate(p.createdAt) }}</text>
                    <text class="item-delete" @click="onDelete(p)">删除</text>
                </view>
            </view>
        </view>
        <view v-else class="empty">还没有生成过方案</view>
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 24rpx 32rpx;
    background: linear-gradient(180deg, #f6f8ff 0%, #eef3ff 100%);
    box-sizing: border-box;
}

.empty {
    text-align: center;
    color: #9ca3af;
    font-size: 28rpx;
    padding: 120rpx 0;
}

.list {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
}

.item {
    background: #ffffff;
    border-radius: 18rpx;
    padding: 24rpx;
    box-shadow: 0 8rpx 20rpx rgba(79, 124, 255, 0.06);
}

.item-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12rpx;
}

.item-title {
    font-size: 28rpx;
    font-weight: 600;
    color: #111827;
    flex: 1;
    margin-right: 16rpx;
}

.item-type {
    font-size: 22rpx;
    color: #4f7cff;
    background: #eef3ff;
    padding: 4rpx 16rpx;
    border-radius: 999rpx;
}

.item-foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.item-time {
    font-size: 22rpx;
    color: #9ca3af;
}

.item-delete {
    font-size: 24rpx;
    color: #ff4d4f;
    padding: 4rpx 16rpx;
    border-radius: 999rpx;
    background: #fff0f0;
}
</style>
