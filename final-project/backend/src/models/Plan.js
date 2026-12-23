// models/Plan.js
// 教学/游戏活动方案记录

const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['teaching', 'game'], required: true, index: true },
    title: { type: String, default: '' },
    input: { type: String, default: '' },                 // 教师输入的需求
    content: { type: mongoose.Schema.Types.Mixed, default: null }, // 结构化方案对象
    createdAt: { type: Date, default: Date.now, index: true },
});

module.exports = mongoose.model('Plan', planSchema);
