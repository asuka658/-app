// models/Story.js
// 儿童看图说话 + 评分记录

const mongoose = require('mongoose');

const storySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    imageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Image', default: null }, // 封面帧,供缩略图
    groupId: { type: String, default: '' },               // 针对哪部连环画
    text: { type: String, required: true },               // 孩子写的短文
    score: { type: mongoose.Schema.Types.Mixed, default: null }, // 结构化评分对象
    createdAt: { type: Date, default: Date.now, index: true },
});

module.exports = mongoose.model('Story', storySchema);
