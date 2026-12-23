// middleware/validate.js
// 参数验证中间件:验证请求体中是否存在非空字符串的 'message' 或 'prompt'

module.exports = (req, res, next) => {
    const { message, prompt } = req.body;
    if (!(message || prompt) || (message && typeof message !== 'string') || (prompt && typeof prompt !== 'string')) {
        return res.status(400).json({
            code: 0,
            error: '无效请求参数',
            details: '请求体中必须包含非空字符串的 "message" 或 "prompt" 参数'
        });
    }
    next();
};
