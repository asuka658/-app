// config/index.js
// 统一从这里读取环境变量,项目里所有配置都集中在这个文件

const path = require('path');

// 加载 backend/.env 文件(用绝对路径,不管从哪个目录启动都能找到)
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const config = {
    port: process.env.PORT || 3000,
    deepseek: {
        apiKey: process.env.DEEPSEEK_API_KEY,
        baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
    },
    volcengine: {
        accessKeyId: process.env.VOLC_ACCESS_KEY_ID,
        secretAccessKey: process.env.VOLC_SECRET_ACCESS_KEY,
        apiBaseUrl: 'https://visual.volcengineapi.com',
        serviceName: 'cv',
        region: 'cn-north-1',
        imageModelReqKey: 'jimeng_t2i_v40',     // 文生图(生成组图) - 即梦 4.0
        imageToImageReqKey: 'jimeng_i2i_v30',   // 图生图(「我的梦想」用)
    },
    mongo: {
        uri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/kids-story',
    },
    jwt: {
        secret: process.env.JWT_SECRET || 'dev-secret-change-me',
        expiresIn: '7d',
    },
};

// 启动时提醒:哪些密钥还没配置
if (!config.deepseek.apiKey) {
    console.warn('WARNING: DEEPSEEK_API_KEY 未设置。DeepSeek 相关接口可能无法正常工作。');
}
if (!config.volcengine.accessKeyId || !config.volcengine.secretAccessKey) {
    console.warn('WARNING: VOLC_ACCESS_KEY_ID 或 VOLC_SECRET_ACCESS_KEY 未设置。火山引擎(即梦)相关接口可能无法正常工作。');
}
if (!process.env.MONGO_URI) {
    console.warn('WARNING: MONGO_URI 未设置,将使用本地默认地址。数据库相关功能(登录/历史)可能无法正常工作。');
}

module.exports = config;
