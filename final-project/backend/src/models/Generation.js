// models/Generation.js
// 教师端「内容生成器」的记录(儿歌/故事/古诗/谜语/评语)

const mongoose = require('mongoose');

const generationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['rhyme', 'story', 'poem', 'riddle', 'comment'], required: true, index: true },
    topic: { type: String, default: '' },       // 教师输入的主题/需求
    content: { type: String, default: '' },     // 生成的正文
    createdAt: { type: Date, default: Date.now, index: true },
});

module.exports = mongoose.model('Generation', generationSchema);
