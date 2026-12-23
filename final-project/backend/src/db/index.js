// db/index.js
// 连接 MongoDB(用 mongoose)

const mongoose = require('mongoose');
const config = require('../config');

async function connectDB() {
    try {
        await mongoose.connect(config.mongo.uri);
        console.log('✅ MongoDB 连接成功');
    } catch (err) {
        console.error('❌ MongoDB 连接失败:', err.message);
        console.error('   请检查 .env 里的 MONGO_URI 是否正确。登录/历史记录等数据库功能将无法使用。');
        // 不退出进程:即使数据库没连上,生图/评分等不需要数据库的接口仍可用
    }
}

module.exports = { connectDB };
