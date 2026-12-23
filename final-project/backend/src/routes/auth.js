// routes/auth.js
// 注册 / 登录

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config');

const router = express.Router();

function signToken(user) {
    return jwt.sign(
        { userId: user._id, role: user.role },
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
    );
}

// 注册
router.post('/auth/register', async (req, res) => {
    try {
        const { username, password, role, nickname } = req.body;

        if (!username || !password || !role) {
            return res.status(400).json({ code: 0, error: '缺少参数', details: '需要 username / password / role' });
        }
        if (!['teacher', 'child'].includes(role)) {
            return res.status(400).json({ code: 0, error: '角色无效', details: 'role 只能是 teacher 或 child' });
        }
        if (String(password).length < 6) {
            return res.status(400).json({ code: 0, error: '密码太短', details: '密码至少 6 位' });
        }

        const exists = await User.findOne({ username });
        if (exists) {
            return res.status(400).json({ code: 0, error: '用户名已存在', details: '请换一个用户名' });
        }

        const hashed = await bcrypt.hash(String(password), 10);
        const user = await User.create({
            username: String(username).trim(),
            password: hashed,
            role,
            nickname: nickname || String(username).trim(),
        });

        res.json({
            code: 1,
            data: {
                token: signToken(user),
                user: { id: user._id, username: user.username, role: user.role, nickname: user.nickname },
            },
        });
    } catch (error) {
        console.error('注册失败:', error);
        res.status(500).json({ code: 0, error: '注册失败', details: error.message });
    }
});

// 登录
router.post('/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ code: 0, error: '缺少参数', details: '需要 username / password' });
        }

        const user = await User.findOne({ username: String(username).trim() });
        if (!user) {
            return res.status(400).json({ code: 0, error: '用户名或密码错误' });
        }

        const ok = await bcrypt.compare(String(password), user.password);
        if (!ok) {
            return res.status(400).json({ code: 0, error: '用户名或密码错误' });
        }

        res.json({
            code: 1,
            data: {
                token: signToken(user),
                user: { id: user._id, username: user.username, role: user.role, nickname: user.nickname },
            },
        });
    } catch (error) {
        console.error('登录失败:', error);
        res.status(500).json({ code: 0, error: '登录失败', details: error.message });
    }
});

module.exports = router;
