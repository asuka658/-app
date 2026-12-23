<script setup>
const version = '1.0.0'
</script>

<template>
    <view class="page">
        <view class="logo">🧸</view>
        <text class="app-name">幼儿园教师AI助手</text>
        <text class="version">版本 v{{ version }}</text>

        <view class="card">
            <text class="card-title">应用简介</text>
            <text class="desc">本应用是一款面向幼儿园教师与小朋友的 AI 教学辅助平台。教师可以一键生成连环画、教学方案，管理班级；小朋友可以看图说话、畅想梦想，快乐成长。</text>
        </view>

        <view class="card">
            <text class="card-title">关于本项目</text>
            <text class="desc">本项目为毕业设计作品，仅供学习与演示使用。</text>
        </view>

        <view class="card">
            <text class="card-title">开发者</text>
            <text class="desc">由热爱教育的开发者倾力打造。</text>
        </view>

        <text class="copyright">© 2026 毕业设计作品</text>
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 60rpx 32rpx;
    background: linear-gradient(180deg, #f6f8ff 0%, #eef3ff 100%);
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.logo {
    font-size: 120rpx;
    margin-top: 40rpx;
}

.app-name {
    font-size: 40rpx;
    font-weight: 700;
    color: #1f2d3d;
    margin-top: 20rpx;
}

.version {
    font-size: 24rpx;
    color: #9ca3af;
    margin-top: 10rpx;
    margin-bottom: 40rpx;
}

.card {
    width: 100%;
    box-sizing: border-box;
    background: #ffffff;
    border-radius: 24rpx;
    padding: 28rpx;
    margin-bottom: 24rpx;
    box-shadow: 0 8rpx 20rpx rgba(79, 124, 255, 0.06);
}

.card-title {
    display: block;
    font-size: 30rpx;
    font-weight: 700;
    color: #1f2d3d;
    margin-bottom: 16rpx;
}

.desc {
    font-size: 27rpx;
    color: #4b5563;
    line-height: 1.7;
}

.copyright {
    font-size: 22rpx;
    color: #c0c8d8;
    margin-top: 40rpx;
}
</style>
