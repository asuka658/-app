// models/User.js
// 用户模型:教师 / 儿童 两类账号

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },               // bcrypt 加密后的密码
    role: { type: String, required: true, enum: ['teacher', 'child'] },
    nickname: { type: String, default: '' },
    avatar: { type: String, default: '' },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', default: null }, // 学生所属班级
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);
