// index.js
// 服务入口:启动服务、监听端口

const app = require('./app');
const config = require('./config');
const { connectDB } = require('./db');

const PORT = config.port;

// 先连数据库,再启动服务(数据库连不上也会继续启动,保证生图等接口可用)
connectDB();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('--- API 客户端配置状态 ---');
    console.log(`  DeepSeek API Key: ${config.deepseek.apiKey ? '✔️ 已设置' : '❌ 未设置'}`);
    console.log(`  DeepSeek Base URL: ${config.deepseek.baseURL ? '✔️ 已设置' : '❌ 未设置'}`);
    console.log(`  Volcengine Access Key ID: ${config.volcengine.accessKeyId ? '✔️ 已设置' : '❌ 未设置'}`);
    console.log(`  Volcengine Secret Access Key: ${config.volcengine.secretAccessKey ? '✔️ 已设置' : '❌ 未设置'}`);
    console.log('\n--- 服务器已就绪，等待请求 ---');
});
