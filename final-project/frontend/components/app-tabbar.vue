<script setup>
import { computed } from 'vue'
import { getUser } from '../utils/auth.js'
import AppIcon from './app-icon.vue'

const props = defineProps({
    current: { type: String, required: true }
})

const role = computed(() => getUser()?.role || 'teacher')

// 每个角色一套 tab；history 是共享页，文字随角色变化
const TAB_CONFIG = {
    teacher: [
        { key: 'home', label: '首页', icon: 'home', url: '/pages/teacher/home' },
        { key: 'create', label: '生成', icon: 'brush', url: '/pages/teacher/create' },
        { key: 'history', label: '我的', icon: 'user', url: '/pages/history/history' },
    ],
    child: [
        { key: 'home', label: '首页', icon: 'home', url: '/pages/child/home' },
        { key: 'gallery', label: '看图说话', icon: 'image', url: '/pages/child/gallery' },
        { key: 'dream', label: '梦想', icon: 'star', url: '/pages/child/dream' },
        { key: 'history', label: '我的', icon: 'book', url: '/pages/history/history' },
    ],
}

const tabs = computed(() => TAB_CONFIG[role.value] || TAB_CONFIG.teacher)
const accent = computed(() => (role.value === 'child' ? '#ff8c78' : '#4f7cff'))

function switchTab(url) {
    uni.reLaunch({ url })
}
</script>

<template>
    <view class="tabbar">
        <view
            v-for="t in tabs"
            :key="t.key"
            class="tab"
            :style="t.key === current ? { color: accent } : {}"
            @click="switchTab(t.url)"
        >
            <AppIcon :name="t.icon" size="44rpx" />
            <text class="tab-label">{{ t.label }}</text>
        </view>
    </view>
</template>

<style scoped>
.tabbar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    background: #ffffff;
    box-shadow: 0 -6rpx 20rpx rgba(0, 0, 0, 0.06);
    padding: 12rpx 0;
    padding-bottom: calc(12rpx + constant(safe-area-inset-bottom)); /* iOS < 11.2 */
    padding-bottom: calc(12rpx + env(safe-area-inset-bottom));      /* 现代浏览器 */
    z-index: 999;
}

.tab {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #9ca3af;
}

.tab-label {
    font-size: 22rpx;
    margin-top: 6rpx;
}
</style>
