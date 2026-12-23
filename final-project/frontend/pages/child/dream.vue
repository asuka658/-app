<script setup>
import { ref } from 'vue'
import { dream as apiDream } from '../../api/index.js'
import { fullUrl } from '../../api/request.js'
import { saveImage } from '../../utils/saveImage.js'
import AppTabbar from '../../components/app-tabbar.vue'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0
const photoPath = ref('')
const dreamText = ref('')
const resultUrl = ref('')
const loading = ref(false)
const saving = ref(false)

function choosePhoto() {
    uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
            photoPath.value = res.tempFilePaths[0]
        }
    })
}

async function submit() {
    if (!photoPath.value) {
        uni.showToast({ title: '请先选一张照片', icon: 'none' })
        return
    }
    if (!dreamText.value.trim()) {
        uni.showToast({ title: '请写下你的梦想', icon: 'none' })
        return
    }
    loading.value = true
    resultUrl.value = ''
    try {
        const res = await apiDream(photoPath.value, dreamText.value.trim())
        resultUrl.value = res?.data?.imageUrl || ''
        if (resultUrl.value) {
            uni.showToast({ title: '梦想照片生成成功', icon: 'success' })
        } else {
            uni.showToast({ title: '生成失败，请重试', icon: 'none' })
        }
    } catch (e) {
        // request.js 已弹 toast
    } finally {
        loading.value = false
    }
}

// 保存生成结果到本地(浏览器端下载)
async function save() {
    if (!resultUrl.value || saving.value) return
    saving.value = true
    try {
        await saveImage(resultUrl.value)
        uni.showToast({ title: '已开始下载', icon: 'success' })
    } catch (e) {
        uni.showToast({ title: '保存失败，请重试', icon: 'none' })
    } finally {
        saving.value = false
    }
}
</script>

<template>
    <view class="page">
        <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />
        <view class="header">
            <text class="title">我的梦想</text>
            <text class="subtitle">上传一张照片，看看长大后的自己</text>
        </view>

        <view class="card">
            <!-- 照片选择 -->
            <view class="photo-box" @click="choosePhoto">
                <image v-if="photoPath" :src="photoPath" mode="aspectFill" class="photo" />
                <view v-else class="photo-placeholder">
                    <text class="plus">＋</text>
                    <text class="photo-tip">点击选择照片</text>
                </view>
            </view>

            <text class="label">你的梦想</text>
            <textarea
                v-model="dreamText"
                class="textarea"
                placeholder="例如：我长大后想当一名宇航员，飞上太空"
            />

            <button class="btn btn-primary" :disabled="loading" @click="submit">
                {{ loading ? '生成中（约 30 秒）...' : '生成未来照片' }}
            </button>
        </view>

        <!-- 生成结果 -->
        <view v-if="resultUrl" class="result-box">
            <text class="label">长大后的你</text>
            <image :src="fullUrl(resultUrl)" mode="aspectFill" class="result-img" />
            <button class="btn btn-save" :disabled="saving" @click="save">
                {{ saving ? '保存中...' : '💾 保存图片' }}
            </button>
        </view>

        <AppTabbar current="dream" />
    </view>
</template>

<style scoped>
.page {
    min-height: 100vh;
    padding: 32rpx;
    padding-bottom: 140rpx;
    background: linear-gradient(180deg, #fff7f0 0%, #ffeef0 100%);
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
    color: #3d2a1f;
    margin-bottom: 12rpx;
}

.subtitle {
    display: block;
    font-size: 26rpx;
    color: #8a6f5f;
}

.card {
    background: #ffffff;
    border-radius: 28rpx;
    padding: 28rpx;
    box-shadow: 0 12rpx 30rpx rgba(255, 140, 120, 0.10);
}

.photo-box {
    width: 100%;
    height: 420rpx;
    border-radius: 18rpx;
    overflow: hidden;
    margin-bottom: 20rpx;
    background: #f3f4f6;
}

.photo {
    width: 100%;
    height: 100%;
}

.photo-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: #fffaf7;
    border: 2rpx dashed #ffcfc0;
    box-sizing: border-box;
}

.plus {
    font-size: 80rpx;
    color: #ffab98;
    line-height: 1;
    margin-bottom: 12rpx;
}

.photo-tip {
    font-size: 26rpx;
    color: #b09a8a;
}

.label {
    display: block;
    font-size: 28rpx;
    font-weight: 600;
    color: #4b362a;
    margin: 20rpx 0 14rpx;
}

.textarea {
    width: 100%;
    min-height: 160rpx;
    box-sizing: border-box;
    padding: 20rpx;
    border: 2rpx solid #ffe0d6;
    border-radius: 18rpx;
    background: #fffaf7;
    font-size: 28rpx;
    color: #2a2018;
}

.btn {
    width: 100%;
    border-radius: 999rpx;
    font-size: 30rpx;
    font-weight: 600;
    margin-top: 24rpx;
}

.btn-primary {
    background: linear-gradient(135deg, #ff8c78 0%, #ffab98 100%);
    color: #fff;
}

.btn-save {
    background: #fff5f2;
    color: #ff8c78;
    border: 2rpx solid #ffd9cd;
}

.result-box {
    margin-top: 24rpx;
}

.result-img {
    width: 100%;
    height: 520rpx;
    border-radius: 20rpx;
    background: #f3f4f6;
}
</style>
