// routes/image.js
// POST /generate-image 教师用分镜脚本生成连环画(逐帧生成,保持主角一致)

const express = require('express');
const { randomUUID } = require('crypto');
const auth = require('../middleware/auth');
const volcengine = require('../services/volcengine');
const Image = require('../models/Image');
const { saveBase64Image } = require('../utils/storage');

const router = express.Router();

// 统一画风,保证连环画各帧风格一致
const STYLE = '儿童绘本插画风格，水彩质感，暖色调，画面温馨童趣，适合幼儿阅读';

router.post('/generate-image', auth, auth.requireRole('teacher'), async (req, res) => {
    try {
        const { character, frames, title } = req.body;
        if (!Array.isArray(frames) || !frames.length) {
            return res.status(400).json({ code: 0, error: '无效请求参数', details: '缺少分镜画面' });
        }
        const comicTitle = (title && typeof title === 'string') ? title.trim() : '';

        const charDesc = (character && typeof character === 'string') ? character.trim() : '';
        const list = frames
            .slice(0, 6)
            .map((f) => ({
                prompt: String(f?.prompt || '').trim(),
                caption: String(f?.caption || '').trim(),
            }))
            .filter((f) => f.prompt);
        if (!list.length) {
            return res.status(400).json({ code: 0, error: '无效请求参数', details: '请填写画面描述' });
        }
        console.log('[Volcengine Generate Comic] 收到请求: 帧数', list.length);

        const groupId = randomUUID();
        const images = [];
        for (let i = 0; i < list.length; i++) {
            // 主角 + 统一画风 + 该帧画面,保证角色与风格一致
            const fullPrompt = (charDesc ? charDesc + '。' : '') + STYLE + '。' + list[i].prompt;
            const results = await volcengine.generateImages(fullPrompt, 1);
            const r = results[0];
            if (!r || (!r.base64 && !r.url)) continue;

            const b64 = Array.isArray(r.base64) ? r.base64[0] : r.base64;
            const imageUrl = b64 ? saveBase64Image(b64) : r.url;

            const img = await Image.create({
                userId: req.user.userId,
                type: 'gallery',
                prompt: list[i].prompt,
                caption: list[i].caption,
                frameIndex: i + 1,
                imageUrl,
                groupId,
                title: comicTitle,
            });
            images.push({ id: img._id, imageUrl, caption: list[i].caption, frameIndex: i + 1 });
        }

        if (!images.length) {
            return res.status(500).json({ code: 0, error: '图像生成失败', details: '未获取到任何图片数据' });
        }
        res.json({ code: 1, data: { images, groupId } });
    } catch (error) {
        console.error('生成图像失败:', error);
        res.status(500).json({ code: 0, error: '图像生成失败', details: error.message });
    }
});

module.exports = router;
