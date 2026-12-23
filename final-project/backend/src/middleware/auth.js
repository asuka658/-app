// middleware/auth.js
// 登录鉴权:校验 JWT,把用户信息挂到 req.user 上

const jwt = require('jsonwebtoken');
const config = require('../config');

function auth(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

    if (!token) {
        return res.status(401).json({ code: 0, error: '未登录', details: '请先登录' });
    }

    try {
        const payload = jwt.verify(token, config.jwt.secret);
        req.user = { userId: payload.userId, role: payload.role };
        next();
    } catch (err) {
        return res.status(401).json({ code: 0, error: '登录已过期', details: '请重新登录' });
    }
}

/**
 * 角色校验:只允许指定角色访问
 * 用法:router.post('/xxx', auth, auth.requireRole('teacher'), handler)
 */
function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ code: 0, error: '无权限', details: '当前账号无权执行此操作' });
        }
        next();
    };
}

module.exports = auth;
module.exports.requireRole = requireRole;
