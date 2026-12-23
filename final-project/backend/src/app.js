// app.js
// 组装 Express 应用:挂中间件 + 挂路由

const path = require('path');
const express = require('express');
const cors = require('cors');

const logger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');
const routes = require('./routes');

const app = express();

// --- 全局中间件 ---
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' })); // 解析 JSON 请求体(放宽限制,支持大图 base64)
app.use(logger);                          // 请求日志

// --- 静态资源:托管生成的图片 ---
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// --- 静态资源:托管文档(答辩材料等,手机浏览器可直接看) ---
// 文档统一放在项目根目录的 docs/(不是 backend/docs)
app.use('/docs', express.static(path.join(__dirname, '../../docs')));

// --- 挂载所有路由 ---
app.use(routes);

// --- 404 处理:访问了不存在的接口 ---
app.use((req, res) => {
    res.status(404).json({
        code: 0,
        error: '接口不存在',
        details: `未找到 ${req.method} ${req.url}`
    });
});

// --- 兜底错误处理(必须放在最后,且要有 4 个参数) ---
app.use(errorHandler);

module.exports = app;
