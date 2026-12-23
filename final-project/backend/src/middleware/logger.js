// middleware/logger.js
// 请求日志中间件:每个请求进来都打印一行

module.exports = (req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    // console.log('Headers:', req.headers); // 根据需要打开，可能非常冗长
    // console.log('Body:', req.body);       // 根据需要打开，可能包含敏感信息
    next();
};
