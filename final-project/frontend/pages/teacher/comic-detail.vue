<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getComicDetail, renameComic, deleteComic } from '../../api/index.js'
import { fullUrl } from '../../api/request.js'

const groupId = ref('')
const title = ref('')
const frames = ref([])  // [{ id, imageUrl, caption, frameIndex }]
const loading = ref(false)

onLoad((query) => {
    groupId.value = query?.groupId ? decodeURIComponent(query.groupId) : ''
    load()
})

async function load() {
    if (!groupId.value) return
    loading.value = true
    try {
        const res = await getComicDetail(groupId.value)
        const data = res?.data || {}
        title.value = data.title || '未命名故事'
        frames.value = data.frames || []
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
    }
}

// 重命名
function onRename() {
    uni.showModal({
        title: '重命名',
        editable: true,
        placeholderText: '输入新标题',
        content: title.value,
        success: async (res) => {
            if (!res.confirm) return
            const newTitle = String(res.content || '').trim()
            if (!newTitle) {
                uni.showToast({ title: '标题不能为空', icon: 'none' })
                return
            }
            try {
                await renameComic(groupId.value, newTitle)
                title.value = newTitle
                uni.showToast({ title: '已重命名', icon: 'success' })
            } catch (e) {
                // request.js 已弹 toast
            }
        }
    })
}

// 删除
function onDelete() {
    uni.showModal({
        title: '删除作品',
        content: `确定删除「${title.value}」吗？删除后无法恢复。`,
        confirmColor: '#ff4d4f',
        success: async (res) => {
            if (!res.confirm) return
            try {
                await deleteComic(groupId.value)
                uni.showToast({ title: '已删除', icon: 'success' })
                setTimeout(() => uni.navigateBack(), 600)
            } catch (e) {
                // request.js 已弹 toast
            }
        }
    })
}
</script>

<template>
    <view class="page">
        <view class="topbar">
            <text class="comic-title">{{ title }}</text>
            <view class="actions">
                <text class="action-btn" @click="onRename">重命名</text>
                <text class="action-btn danger" @click="onDelete">删除</text>
            </view>
        </view>

        <view v-if="loading" class="empty">加载中...</view>
        <view v-else-if="frames.length" class="swiper-box">
            <swiper class="swiper" :indicator-dots="true">
                <swiper-item v-for="f in frames" :key="f.id" class="swiper-item">
                    <view class="frame">
                        <image :src="fullUrl(f.imageUrl)" mode="aspectFill" class="frame-img" />
                        <view class="caption-box">
                            <text class="caption-index">第 {{ f.frameIndex }} 幕</text>
                            <text v-if="f.caption" class="caption">{{ f.caption }}</text>
                        </view>
                    </view>
                </swiper-item>
            </swiper>
        </view>
        <view v-else class="empty">这部连环画没有图片</view>
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 24rpx 32rpx 48rpx;
    background: linear-gradient(180deg, #f6f8ff 0%, #eef3ff 100%);
    box-sizing: border-box;
}

.topbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12rpx 4rpx 28rpx;
}

.comic-title {
    font-size: 36rpx;
    font-weight: 700;
    color: #1f2d3d;
    flex: 1;
    margin-right: 16rpx;
}

.actions {
    display: flex;
    gap: 16rpx;
    flex-shrink: 0;
}

.action-btn {
    font-size: 26rpx;
    color: #4f7cff;
    padding: 8rpx 20rpx;
    border-radius: 999rpx;
    background: #eef3ff;
}

.action-btn.danger {
    color: #ff4d4f;
    background: #fff0f0;
}

.empty {
    text-align: center;
    color: #9ca3af;
    font-size: 28rpx;
    padding: 120rpx 0;
}

.swiper-box {
    width: 100%;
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
    box-shadow: 0 12rpx 30rpx rgba(79, 124, 255, 0.12);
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
    color: #4f7cff;
    margin-bottom: 8rpx;
}

.caption {
    display: block;
    font-size: 28rpx;
    color: #1f2937;
    line-height: 1.6;
}
</style>
