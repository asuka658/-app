// routes/debug.js
// GET /debug-env 调试接口:查看环境变量配置状态

const express = require('express');
const config = require('../config');

const router = express.Router();

router.get('/debug-env', (req, res) => {
    res.json({
        'DEEPSEEK_API_KEY': config.deepseek.apiKey ? '✔️ 已设置' : '❌ 未设置',
        'DEEPSEEK_BASE_URL': config.deepseek.baseURL ? '✔️ 已设置' : '❌ 未设置',
        'VOLC_ACCESS_KEY_ID': config.volcengine.accessKeyId ? '✔️ 已设置' : '❌ 未设置',
        'VOLC_SECRET_ACCESS_KEY': config.volcengine.secretAccessKey ? '✔️ 已设置' : '❌ 未设置',
        '所有 VOLC/DEEPSEEK 环境变量': Object.keys(process.env).filter(key => key.includes('VOLC') || key.includes('DEEPSEEK'))
    });
});

module.exports = router;
