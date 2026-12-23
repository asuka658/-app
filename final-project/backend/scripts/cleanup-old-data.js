// scripts/cleanup-old-data.js
// 一次性清理脚本:删掉改成连环画之前的旧数据
//   - 所有图库图(type=gallery) → 清空(梦想图 type=dream 保留)
//   - 所有看图说话记录(Story) → 清空
// 用法:在 backend 目录下运行 `node scripts/cleanup-old-data.js`

const mongoose = require('mongoose');
const config = require('../src/config');
const Image = require('../src/models/Image');
const Story = require('../src/models/Story');

async function main() {
    await mongoose.connect(config.mongo.uri);
    console.log('✅ MongoDB 连接成功');

    const galleryRes = await Image.deleteMany({ type: 'gallery' });
    const storyRes = await Story.deleteMany({});

    console.log(`已删除图库图(type=gallery): ${galleryRes.deletedCount} 张`);
    console.log(`已删除看图说话记录(Story): ${storyRes.deletedCount} 条`);
    console.log('梦想图(type=dream) 已保留');

    await mongoose.disconnect();
    console.log('清理完成');
}

main().catch((err) => {
    console.error('清理失败:', err.message);
    process.exit(1);
});
