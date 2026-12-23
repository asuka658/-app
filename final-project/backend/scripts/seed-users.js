// scripts/seed-users.js
// 一次性脚本:预建测试账号(密码统一 123456)
//   teacher01 / 123456 / 王老师 (teacher)
//   xiaoming  / 123456 / 小明   (child)
// 用法:在 backend 目录下运行 `node scripts/seed-users.js`

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const config = require('../src/config');
const User = require('../src/models/User');

const USERS = [
    { username: 'teacher01', password: '123456', role: 'teacher', nickname: '王老师' },
    { username: 'xiaoming', password: '123456', role: 'child', nickname: '小明' },
];

async function main() {
    await mongoose.connect(config.mongo.uri);
    console.log('✅ MongoDB 连接成功');

    for (const u of USERS) {
        const exists = await User.findOne({ username: u.username });
        if (exists) {
            console.log(`⏭️  已存在,跳过: ${u.username} (${u.role})`);
            continue;
        }
        const hashed = await bcrypt.hash(u.password, 10);
        await User.create({
            username: u.username,
            password: hashed,
            role: u.role,
            nickname: u.nickname,
        });
        console.log(`✅ 已创建: ${u.username} / ${u.password} (${u.role}, 昵称:${u.nickname})`);
    }

    await mongoose.disconnect();
    console.log('完成');
}

main().catch((err) => {
    console.error('创建失败:', err.message);
    process.exit(1);
});
