// routes/user.js
// 用户设置:修改昵称 / 修改密码

const express = require('express');
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// PUT /user/nickname 修改昵称
router.put('/user/nickname', auth, async (req, res) => {
    try {
        const nickname = String(req.body?.nickname || '').trim();
        if (!nickname) {
            return res.status(400).json({ code: 0, error: '缺少参数', details: '请填写昵称' });
        }
        if (nickname.length > 20) {
            return res.status(400).json({ code: 0, error: '昵称过长', details: '昵称最多 20 个字' });
        }

        const user = await User.findByIdAndUpdate(
            req.user.userId,
            { $set: { nickname } },
            { new: true }
        ).select('username nickname role');
        if (!user) {
            return res.status(404).json({ code: 0, error: '用户不存在', details: '找不到这个账号' });
        }

        res.json({
            code: 1,
            data: { user: { id: user._id, username: user.username, role: user.role, nickname: user.nickname } },
        });
    } catch (error) {
        console.error('修改昵称失败:', error);
        res.status(500).json({ code: 0, error: '修改昵称失败', details: error.message });
    }
});

// PUT /user/password 修改密码
router.put('/user/password', auth, async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body || {};
        if (!oldPassword || !newPassword) {
            return res.status(400).json({ code: 0, error: '缺少参数', details: '请填写旧密码和新密码' });
        }
        if (String(newPassword).length < 6) {
            return res.status(400).json({ code: 0, error: '密码太短', details: '新密码至少 6 位' });
        }

        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ code: 0, error: '用户不存在', details: '找不到这个账号' });
        }

        const ok = await bcrypt.compare(String(oldPassword), user.password);
        if (!ok) {
            return res.status(400).json({ code: 0, error: '旧密码错误', details: '旧密码输入不正确' });
        }

        user.password = await bcrypt.hash(String(newPassword), 10);
        await user.save();

        res.json({ code: 1, data: { ok: true } });
    } catch (error) {
        console.error('修改密码失败:', error);
        res.status(500).json({ code: 0, error: '修改密码失败', details: error.message });
    }
});

module.exports = router;
