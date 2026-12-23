<script setup>
import { ref } from 'vue'
import { onShow, onReachBottom } from '@dcloudio/uni-app'
import { getHistory, deleteGeneration } from '../../api/index.js'
import { formatDateTime } from '../../utils/format.js'

const TABS = [
    { key: 'all', label: '全部' },
    { key: 'rhyme', label: '儿歌' },
    { key: 'story', label: '故事' },
    { key: 'poem', label: '古诗' },
    { key: 'riddle', label: '谜语' },
    { key: 'comment', label: '评语' },
]
const TYPE_NAMES = { rhyme: '儿歌', story: '故事', poem: '古诗', riddle: '谜语', comment: '评语' }
const TYPE_ICONS = { rhyme: '🎵', story: '📜', poem: '🏮', riddle: '❓', comment: '✍️' }

const activeType = ref('all')
const list = ref([])
const loading = ref(false)
const loadingMore = ref(false)
const hasMore = ref(false)
const page = ref(1)
const PAGE_SIZE = 20

async function load(reset = true) {
    if (loading.value || loadingMore.value) return
    if (reset) {
        loading.value = true
        page.value = 1
    } else {
        loadingMore.value = true
    }
    try {
        const res = await getHistory({
            type: activeType.value === 'all' ? '' : activeType.value,
            page: page.value,
            pageSize: PAGE_SIZE,
        })
        const generations = res?.data?.generations || []
        list.value = reset ? generations : list.value.concat(generations)
        hasMore.value = !!res?.data?.generationHasMore
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
        loadingMore.value = false
    }
}

function switchTab(key) {
    if (activeType.value === key) return
    activeType.value = key
    load(true)
}

function loadMore() {
    if (!hasMore.value || loading.value || loadingMore.value) return
    page.value += 1
    load(false)
}

onShow(() => load(true))
onReachBottom(loadMore)

function copy(g) {
    uni.setClipboardData({
        data: g.content || '',
        success: () => uni.showToast({ title: '已复制', icon: 'success' }),
    })
}

function onDelete(g) {
    uni.showModal({
        title: '删除记录',
        content: `确定删除这条「${TYPE_NAMES[g.type] || '生成'}」记录吗？`,
        confirmColor: '#ff4d4f',
        success: async (res) => {
            if (!res.confirm) return
            try {
                await deleteGeneration(g._id)
                uni.showToast({ title: '已删除', icon: 'success' })
                load(true)
            } catch (e) {
                // request.js 已弹 toast
            }
        },
    })
}
</script>

<template>
    <view class="page">
        <view class="tabs">
            <view
                v-for="t in TABS"
                :key="t.key"
                class="tab"
                :class="{ active: activeType === t.key }"
                @click="switchTab(t.key)"
            >{{ t.label }}</view>
        </view>

        <view v-if="loading" class="empty">加载中...</view>
        <view v-else-if="list.length" class="list">
            <view v-for="g in list" :key="g._id" class="item">
                <view class="item-head">
                    <text class="item-type">{{ TYPE_ICONS[g.type] }} {{ TYPE_NAMES[g.type] || '生成' }}</text>
                    <text class="item-time">{{ formatDateTime(g.createdAt) }}</text>
                </view>
                <text class="item-topic">{{ g.topic }}</text>
                <text class="item-content">{{ g.content }}</text>
                <view class="item-foot">
                    <text class="item-action" @click="copy(g)">📋 复制</text>
                    <text class="item-delete" @click="onDelete(g)">删除</text>
                </view>
            </view>

            <view class="load-more">
                <text v-if="loadingMore">加载中...</text>
                <text v-else-if="hasMore" class="load-btn" @click="loadMore">点击加载更多</text>
                <text v-else>已经到底啦</text>
            </view>
        </view>
        <view v-else class="empty">还没有生成过内容</view>
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 24rpx 32rpx;
    background: linear-gradient(180deg, #f6f8ff 0%, #eef3ff 100%);
    box-sizing: border-box;
}

.tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 16rpx;
    margin-bottom: 24rpx;
}

.tab {
    padding: 10rpx 30rpx;
    border-radius: 999rpx;
    background: #ffffff;
    color: #6b7280;
    font-size: 26rpx;
    border: 2rpx solid #e5e7eb;
}

.tab.active {
    background: #4f7cff;
    color: #ffffff;
    border-color: #4f7cff;
    font-weight: 600;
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

.item-type {
    font-size: 24rpx;
    color: #4f7cff;
    background: #eef3ff;
    padding: 4rpx 18rpx;
    border-radius: 999rpx;
    font-weight: 600;
}

.item-time {
    font-size: 22rpx;
    color: #9ca3af;
}

.item-topic {
    display: block;
    font-size: 28rpx;
    font-weight: 600;
    color: #111827;
    margin-bottom: 12rpx;
}

.item-content {
    display: block;
    font-size: 26rpx;
    color: #374151;
    line-height: 1.7;
    white-space: pre-wrap;
    word-break: break-word;
    background: #f9fbff;
    border-radius: 12rpx;
    padding: 20rpx;
}

.item-foot {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 28rpx;
    margin-top: 16rpx;
}

.item-action {
    font-size: 24rpx;
    color: #4f7cff;
}

.item-delete {
    font-size: 24rpx;
    color: #ff4d4f;
    padding: 4rpx 16rpx;
    border-radius: 999rpx;
    background: #fff0f0;
}

.load-more {
    text-align: center;
    color: #9ca3af;
    font-size: 26rpx;
    padding: 24rpx 0;
}

.load-btn {
    color: #4f7cff;
    font-weight: 600;
}
</style>
