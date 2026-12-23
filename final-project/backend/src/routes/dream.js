// routes/dream.js
// POST /dream 儿童上传照片 + 梦想,即梦「图生图」生成未来照片

const express = require('express');
const multer = require('multer');
const auth = require('../middleware/auth');
const volcengine = require('../services/volcengine');
const Image = require('../models/Image');
const config = require('../config');
const { saveBase64Image } = require('../utils/storage');

const router = express.Router();

// 照片只存在内存里,不落盘(保护儿童隐私)
// 即梦图生图对输入图有大小限制(约 4.7MB),这里限 4MB,超出给清晰提示
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 4 * 1024 * 1024 }, // 4MB
});

// 即梦图生图支持的输入格式
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// 把 multer 的报错(如文件过大)转成清晰的 JSON 提示,而不是 500
function handleUpload(req, res, next) {
    upload.single('photo')(req, res, (err) => {
        if (err) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ code: 0, error: '照片太大', details: '请选择 4MB 以内的照片' });
            }
            return res.status(400).json({ code: 0, error: '照片上传失败', details: err.message });
        }
        next();
    });
}

router.post('/dream', auth, auth.requireRole('child'), handleUpload, async (req, res) => {
    try {
        const dream = String(req.body.dream || '').trim();
        if (!req.file) {
            return res.status(400).json({ code: 0, error: '缺少照片', details: '请上传一张孩子的照片' });
        }
        if (!ALLOWED_TYPES.includes(req.file.mimetype)) {
            return res.status(400).json({ code: 0, error: '照片格式不支持', details: '请上传 JPG 或 PNG 格式的照片' });
        }
        if (!dream) {
            return res.status(400).json({ code: 0, error: '缺少梦想', details: '请写下孩子的梦想' });
        }

        const photoBase64 = req.file.buffer.toString('base64');
        const prompt = `根据这张儿童照片，生成这个孩子长大实现梦想后的场景图片。梦想：${dream}。尽量保留孩子的面部特征，画面温暖、充满希望、适合儿童观看。`;

        console.log('[Dream] 收到请求,梦想:', dream, '照片大小(KB):', Math.round(req.file.size / 1024));

        const results = await volcengine.generateImages(prompt, 1, {
            reqKey: config.volcengine.imageToImageReqKey,
            binaryDataBase64: photoBase64,
        });

        const r = results[0];
        if (!r || (!r.base64 && !r.url)) {
            return res.status(500).json({ code: 0, error: '图片生成失败', details: '未获取到生成的图片' });
        }

        const b64 = Array.isArray(r.base64) ? r.base64[0] : r.base64;
        const imageUrl = b64 ? saveBase64Image(b64) : r.url;

        const img = await Image.create({
            userId: req.user.userId,
            type: 'dream',
            dreamText: dream,
            imageUrl,
        });

        res.json({ code: 1, data: { id: img._id, imageUrl } });
    } catch (error) {
        console.error('我的梦想生成失败:', error.message);
        // 根据即梦的报错,给用户一句可操作的建议
        const msg = String(error.message || '');
        let hint = '';
        if (/图片|尺寸|大小|过大|格式|image|size|dimension|format/i.test(msg)) {
            hint = '（可能是照片太大或尺寸超限，请换一张更小、JPG 格式的照片试试）';
        }
        res.status(500).json({ code: 0, error: '我的梦想生成失败', details: msg + hint });
    }
});

module.exports = router;
