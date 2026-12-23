// routes/class.js
// 班级系统:老师建班(生成邀请码) / 学生邀请码加入 / 老师查看本班学生作品

const express = require('express');
const crypto = require('crypto');
const auth = require('../middleware/auth');
const User = require('../models/User');
const ClassModel = require('../models/Class');
const Story = require('../models/Story');
const Image = require('../models/Image');

const router = express.Router();

// 生成 6 位邀请码(去掉易混淆的 0/O/1/I)
function genInviteCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars[crypto.randomInt(chars.length)];
    }
    return code;
}

// 生成唯一邀请码(查重,最多试 10 次)
async function genUniqueInviteCode() {
    for (let i = 0; i < 10; i++) {
        const code = genInviteCode();
        const exists = await ClassModel.findOne({ inviteCode: code });
        if (!exists) return code;
    }
    throw new Error('生成邀请码失败，请重试');
}

// POST /class/create 老师建班(一个老师只建一个班)
router.post('/class/create', auth, auth.requireRole('teacher'), async (req, res) => {
    try {
        const { name } = req.body;
        if (!name || typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({ code: 0, error: '缺少参数', details: '请填写班级名称' });
        }

        // 已建过班则直接返回
        const existing = await ClassModel.findOne({ teacherId: req.user.userId });
        if (existing) {
            return res.json({ code: 1, data: { class: existing } });
        }

        const inviteCode = await genUniqueInviteCode();
        const cls = await ClassModel.create({
            name: String(name).trim(),
            teacherId: req.user.userId,
            inviteCode,
        });

        console.log('[Class] 创建班级:', cls.name, '邀请码:', inviteCode);
        res.json({ code: 1, data: { class: cls } });
    } catch (error) {
        console.error('创建班级失败:', error);
        res.status(500).json({ code: 0, error: '创建班级失败', details: error.message });
    }
});

// GET /class/my 我的班级(按角色返回不同内容)
router.get('/class/my', auth, async (req, res) => {
    try {
        const { userId, role } = req.user;

        if (role === 'teacher') {
            const cls = await ClassModel.findOne({ teacherId: userId });
            if (!cls) {
                return res.json({ code: 1, data: { class: null, students: [] } });
            }
            // 本班学生列表 + 作品统计
            const students = await User.find({ classId: cls._id }).select('username nickname createdAt');
            const withCounts = await Promise.all(students.map(async (s) => {
                const [storyCount, dreamCount] = await Promise.all([
                    Story.countDocuments({ userId: s._id }),
                    Image.countDocuments({ userId: s._id, type: 'dream' }),
                ]);
                return {
                    id: s._id,
                    username: s.username,
                    nickname: s.nickname,
                    storyCount,
                    dreamCount,
                };
            }));
            return res.json({
                code: 1,
                data: { class: { id: cls._id, name: cls.name, inviteCode: cls.inviteCode }, students: withCounts },
            });
        }

        // child:返回自己加入的班级 + 老师昵称
        const user = await User.findById(userId).select('classId');
        if (!user?.classId) {
            return res.json({ code: 1, data: { class: null } });
        }
        const cls = await ClassModel.findById(user.classId).populate('teacherId', 'nickname username');
        res.json({
            code: 1,
            data: {
                class: {
                    id: cls._id,
                    name: cls.name,
                    teacherName: cls.teacherId?.nickname || cls.teacherId?.username || '',
                },
            },
        });
    } catch (error) {
        console.error('获取班级失败:', error);
        res.status(500).json({ code: 0, error: '获取班级失败', details: error.message });
    }
});

// POST /class/join 学生用邀请码加入班级
router.post('/class/join', auth, auth.requireRole('child'), async (req, res) => {
    try {
        const { inviteCode } = req.body;
        if (!inviteCode || typeof inviteCode !== 'string' || !inviteCode.trim()) {
            return res.status(400).json({ code: 0, error: '缺少参数', details: '请填写邀请码' });
        }

        const cls = await ClassModel.findOne({ inviteCode: String(inviteCode).trim().toUpperCase() });
        if (!cls) {
            return res.status(400).json({ code: 0, error: '邀请码错误', details: '没找到这个班级，请检查邀请码' });
        }

        const user = await User.findById(req.user.userId);
        if (user.classId) {
            return res.status(400).json({ code: 0, error: '已加入班级', details: '你已经在一个班级里了' });
        }

        user.classId = cls._id;
        await user.save();

        res.json({ code: 1, data: { class: { id: cls._id, name: cls.name } } });
    } catch (error) {
        console.error('加入班级失败:', error);
        res.status(500).json({ code: 0, error: '加入班级失败', details: error.message });
    }
});

// GET /class/student/:studentId/works 老师查看本班学生作品
router.get('/class/student/:studentId/works', auth, auth.requireRole('teacher'), async (req, res) => {
    try {
        const { studentId } = req.params;
        const myClass = await ClassModel.findOne({ teacherId: req.user.userId });
        if (!myClass) {
            return res.status(403).json({ code: 0, error: '无权限', details: '你还没有班级' });
        }
        const student = await User.findById(studentId).select('nickname username classId');
        if (!student || String(student.classId) !== String(myClass._id)) {
            return res.status(403).json({ code: 0, error: '无权限', details: '该学生不在你的班级' });
        }

        const [stories, dreams] = await Promise.all([
            Story.find({ userId: studentId }).sort({ createdAt: -1 }).populate('imageId', 'imageUrl'),
            Image.find({ userId: studentId, type: 'dream' }).sort({ createdAt: -1 }).select('imageUrl dreamText createdAt'),
        ]);

        res.json({
            code: 1,
            data: {
                student: { id: student._id, nickname: student.nickname, username: student.username },
                stories,
                dreams,
            },
        });
    } catch (error) {
        console.error('获取学生作品失败:', error);
        res.status(500).json({ code: 0, error: '获取学生作品失败', details: error.message });
    }
});

module.exports = router;
