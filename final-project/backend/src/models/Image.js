// models/Image.js
// 图片模型:教师生成的组图(gallery)/ 儿童的梦想图(dream)

const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['gallery', 'dream'], default: 'gallery', index: true },
    prompt: { type: String, default: '' },       // 生成图片用的提示词
    dreamText: { type: String, default: '' },    // 梦想图才有:孩子写的梦想
    imageUrl: { type: String, required: true },  // 本地相对路径,如 /uploads/xxx.jpg
    groupId: { type: String, default: '', index: true },      // 组图同组标识(一部连环画共享一个)
    title: { type: String, default: '' },        // 连环画标题(同组帧一致)
    caption: { type: String, default: '' },      // 连环画旁白
    frameIndex: { type: Number, default: null }, // 连环画第几帧(1 起)
    createdAt: { type: Date, default: Date.now, index: true },
});

module.exports = mongoose.model('Image', imageSchema);
