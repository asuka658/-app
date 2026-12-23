// models/Class.js
// 班级模型:老师创建班级,学生通过邀请码加入

const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },                    // 班级名,如「向日葵班」
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // 班主任
    inviteCode: { type: String, required: true, unique: true },            // 6 位邀请码
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Class', classSchema);
